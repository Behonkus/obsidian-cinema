# Security audit regression: Origin guard, CORS credentials, legacy admin lock, poster traversal,
# signed licence tokens, usage ping Pro binding, Stripe origin_url host check.
import os
import json
import base64
import asyncio
import uuid
import pytest
import requests
from dotenv import load_dotenv
from cryptography.hazmat.primitives.serialization import load_pem_public_key

load_dotenv("/app/frontend/.env")
load_dotenv("/app/backend/.env")
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
HOST = BASE_URL.split("://", 1)[1]
ADMIN = {"Authorization": "Bearer test_admin_session_token"}
FREE = {"Authorization": "Bearer test_free_session_token"}
EVIL = "https://evil.example"
PUB = load_pem_public_key(b"""-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAhymN7z5U2Cxd1I3XxjbVFtT6CdGQEHg5NsXu6AbH/kc=
-----END PUBLIC KEY-----""")


def _db():
    from motor.motor_asyncio import AsyncIOMotorClient
    return AsyncIOMotorClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]


def run(coro_fn):
    async def w():
        db = _db()
        try:
            return await coro_fn(db)
        finally:
            db.client.close()
    return asyncio.run(w())


# ---- Origin guard ----
class TestOriginGuard:
    @pytest.mark.parametrize("method,path", [("post", "/api/usage/ping"), ("post", "/api/auth/logout"),
                                             ("put", "/api/admin/users/x/notes"), ("delete", "/api/admin/licenses/x"),
                                             ("patch", "/api/anything")])
    def test_foreign_origin_blocked(self, method, path):
        r = getattr(requests, method)(f"{BASE_URL}{path}", headers={**ADMIN, "Origin": EVIL}, json={})
        assert r.status_code == 403
        assert r.json()["detail"] == "Cross-site request blocked"
        assert r.headers.get("access-control-allow-origin") is None  # browser blocks reading without it

    @pytest.mark.parametrize("origin", [f"https://{HOST}.evil.example", f"https://evil.example@{HOST}", f"http://sub.{HOST}"])
    def test_lookalike_origins_blocked(self, origin):
        r = requests.post(f"{BASE_URL}/api/usage/ping", headers={"Origin": origin}, json={})
        assert r.status_code == 403

    @pytest.mark.parametrize("origin", [BASE_URL, "null", "file://", None])
    def test_allowed_origins(self, origin):
        h = {"Origin": origin} if origin else {}
        r = requests.post(f"{BASE_URL}/api/usage/ping", headers=h, json={})
        assert r.status_code == 200 and r.json() == {"ok": True}

    def test_get_with_foreign_origin_no_credentials(self):
        r = requests.get(f"{BASE_URL}/api/auth/me", headers={**FREE, "Origin": EVIL})
        assert r.headers.get("access-control-allow-origin") is None  # browser blocks reading without it
        pre = requests.options(f"{BASE_URL}/api/auth/me", headers={"Origin": EVIL, "Access-Control-Request-Method": "POST"})
        assert pre.headers.get("access-control-allow-origin") is None

    def test_same_origin_admin_write_works(self):
        r = requests.get(f"{BASE_URL}/api/admin/users", headers={**ADMIN, "Origin": BASE_URL})
        assert r.status_code == 200


# ---- Legacy endpoints admin-only ----
LEGACY = [("get", "/api/filesystem/browse"), ("get", "/api/filesystem/drives"), ("get", "/api/movies"),
          ("get", "/api/stats"), ("get", "/api/collections"), ("get", "/api/directories"),
          ("post", "/api/scan"), ("post", "/api/settings"), ("post", "/api/settings/test-tmdb"),
          ("delete", "/api/posters/cache"), ("get", "/api/movies/"), ("get", "/api/scan/progress/abc")]


class TestLegacyLock:
    @pytest.mark.parametrize("method,path", LEGACY)
    def test_anonymous_401(self, method, path):
        r = getattr(requests, method)(f"{BASE_URL}{path}", json={})
        assert r.status_code == 401, r.text

    @pytest.mark.parametrize("method,path", LEGACY)
    def test_non_admin_403(self, method, path):
        r = getattr(requests, method)(f"{BASE_URL}{path}", headers=FREE, json={})
        assert r.status_code == 403, r.text

    @pytest.mark.parametrize("path", ["/api/filesystem/browse", "/api/movies", "/api/stats", "/api/collections", "/api/directories"])
    def test_admin_get_ok(self, path):
        r = requests.get(f"{BASE_URL}{path}", headers=ADMIN)
        assert r.status_code == 200, r.text

    def test_settings_get_public_masked(self):
        r = requests.get(f"{BASE_URL}/api/settings")
        assert r.status_code == 200
        d = r.json()
        assert "tmdb_api_key" not in d
        if d.get("tmdb_key_masked"):
            assert d["tmdb_key_masked"].startswith("********...")
            assert len(d["tmdb_key_masked"]) == 15


# ---- Poster traversal ----
class TestPosterTraversal:
    @pytest.mark.parametrize("p", ["/api/posters/w500/..%2F..%2Fserver.py", "/api/posters/..%2F..%2Fbackend/.env",
                                   "/api/posters/w500/%2e%2e%2f.env", "/api/posters/w500/..%252fserver.py",
                                   "/api/posters/backdrops/..%2F..%2F/server.py", "/api/posters/w500/..jpg",
                                   "/api/posters/w500/...%2F.env.jpg", "/api/posters/w500/nonexistent.jpg"])
    def test_traversal_404(self, p):
        r = requests.get(f"{BASE_URL}{p}")
        assert r.status_code == 404
        assert "MONGO" not in r.text and "import" not in r.text


# ---- Signed licence + usage ping ----
@pytest.fixture(scope="module")
def test_licence():
    key = f"TEST-SEC-{uuid.uuid4().hex[:8].upper()}"
    machine = f"TESTSECMACHINE{uuid.uuid4().hex[:10]}"
    other = f"TESTSECOTHER{uuid.uuid4().hex[:10]}"

    async def ins(db):
        await db.license_keys.insert_one({"license_key": key, "user_id": "TEST_sec_user", "email": "TEST_sec@example.com",
                                          "is_active": True, "activated_machine_id": None, "activated_at": None})
    run(ins)
    yield key, machine, other

    async def clean(db):
        await db.license_keys.delete_one({"license_key": key})
        await db.usage_tracking.delete_many({"machine_id": {"$in": [machine, other]}})
    run(clean)


def _check_sig(d, key, machine):
    assert isinstance(d.get("token"), str) and isinstance(d.get("sig"), str)
    PUB.verify(base64.b64decode(d["sig"]), d["token"].encode())  # raises if invalid
    p = json.loads(d["token"])
    assert p["k"] == key and p["m"] == machine


class TestSignedLicence:
    def test_activate_signed(self, test_licence):
        key, machine, _ = test_licence
        r = requests.post(f"{BASE_URL}/api/license/activate", json={"license_key": key.lower(), "machine_id": machine})
        d = r.json()
        assert r.status_code == 200 and d["success"] is True
        _check_sig(d, key, machine)

    def test_validate_signed(self, test_licence):
        key, machine, _ = test_licence
        d = requests.post(f"{BASE_URL}/api/license/validate", json={"license_key": key, "machine_id": machine}).json()
        assert d["valid"] is True
        _check_sig(d, key, machine)

    def test_tampered_token_fails(self, test_licence):
        key, machine, _ = test_licence
        d = requests.post(f"{BASE_URL}/api/license/validate", json={"license_key": key, "machine_id": machine}).json()
        bad = d["token"].replace(machine, "OTHERMACHINE")
        with pytest.raises(Exception):
            PUB.verify(base64.b64decode(d["sig"]), bad.encode())

    def test_validate_other_machine_no_token(self, test_licence):
        key, _, other = test_licence
        d = requests.post(f"{BASE_URL}/api/license/validate", json={"license_key": key, "machine_id": other}).json()
        assert d["valid"] is False and "token" not in d and "sig" not in d

    def test_invalid_key_no_token(self):
        d = requests.post(f"{BASE_URL}/api/license/activate", json={"license_key": "NOPE-NOPE", "machine_id": "x"}).json()
        assert d["success"] is False and "token" not in d

    def test_usage_ping_pro_binding(self, test_licence):
        key, machine, other = test_licence
        for m in (machine, other):
            r = requests.post(f"{BASE_URL}/api/usage/ping", json={"machine_id": m, "license_key": key, "version": "TEST"})
            assert r.status_code == 200

        async def read(db):
            return {m: await db.usage_tracking.find_one({"machine_id": m}, {"_id": 0}) for m in (machine, other)}
        rows = run(read)
        assert rows[machine]["is_pro"] is True and rows[machine]["license_key"] == key
        assert rows[other]["is_pro"] is False

    def test_usage_ping_fake_key(self, test_licence):
        _, _, other = test_licence
        requests.post(f"{BASE_URL}/api/usage/ping", json={"machine_id": other, "license_key": "FAKE-KEY-123"})

        async def read(db):
            return await db.usage_tracking.find_one({"machine_id": other}, {"_id": 0})
        row = run(read)
        assert row["is_pro"] is False and row["license_key"] is None

    def test_usage_ping_bad_types_no_500(self):
        for body in ({"machine_id": 12345678}, [1, 2], {"machine_id": None}):
            r = requests.post(f"{BASE_URL}/api/usage/ping", json=body)
            assert r.status_code == 200, f"{body} -> {r.status_code}"


# ---- Stripe origin_url ----
class TestStripeOrigin:
    def test_foreign_origin_url_400(self):
        r = requests.post(f"{BASE_URL}/api/stripe/create-checkout-session", headers=FREE,
                          json={"origin_url": "https://evil.example"})
        assert r.status_code == 400
        assert r.json()["detail"] == "Invalid return address"

    def test_javascript_scheme_400(self):
        r = requests.post(f"{BASE_URL}/api/stripe/create-checkout-session", headers=FREE,
                          json={"origin_url": f"javascript://{HOST}"})
        assert r.status_code == 400

    def test_anonymous_401(self):
        r = requests.post(f"{BASE_URL}/api/stripe/create-checkout-session", json={"origin_url": BASE_URL})
        assert r.status_code == 401
