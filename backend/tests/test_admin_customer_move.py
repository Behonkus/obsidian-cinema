# Admin tools: usage grouping fields, move licence, customer profile, notes
# Requires seed: python3 /app/memory/seed_admin_tools.py (tests reseed state at end via move-back)
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
TOKEN = "test_admin_session_token"
KEY = "TEST-MOVE-0001"
OLD, NEW = "MACHINE-OLD-AAAA1111", "MACHINE-NEW-BBBB2222"
EMAIL = "mover@example.com"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    return s


def _usage(client):
    r = client.get(f"{BASE_URL}/api/admin/usage")
    assert r.status_code == 200
    return {x["machine_id"]: x for x in r.json()["records"]}


# Auth gating on new endpoints
def test_new_endpoints_require_admin():
    assert requests.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY, "machine_id": NEW}).status_code in (401, 403)
    assert requests.get(f"{BASE_URL}/api/admin/customer", params={"email": EMAIL}).status_code in (401, 403)
    assert requests.put(f"{BASE_URL}/api/admin/customer/notes", json={"email": EMAIL, "notes": "x"}).status_code in (401, 403)
    free = {"Authorization": "Bearer test_free_session_token"}
    assert requests.get(f"{BASE_URL}/api/admin/customer", params={"email": EMAIL}, headers=free).status_code in (401, 403)
    assert requests.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY, "machine_id": NEW}, headers=free).status_code in (401, 403)


# Usage enrichment fields
def test_usage_fields_initial(client):
    u = _usage(client)
    assert u[OLD]["email"] == EMAIL and u[OLD]["name"] == "Mia Mover"
    assert u[OLD]["registered"] is True and u[OLD]["other_computer"] is False
    assert u[NEW]["registered"] is False and u[NEW]["other_computer"] is True and u[NEW]["retired"] is False
    assert "MACHINE-QUIET-CCCC" in u and u["MACHINE-QUIET-CCCC"]["email"] is None
    assert u[OLD]["gift"] is False


# Customer profile
def test_customer_profile(client):
    r = client.get(f"{BASE_URL}/api/admin/customer", params={"email": "MOVER@example.com"})
    assert r.status_code == 200
    d = r.json()
    assert d["user"]["name"] == "Mia Mover"
    assert any(p["amount"] == 1999 and p["payment_status"] == "paid" for p in d["payments"])
    assert [l["license_key"] for l in d["licenses"]] == [KEY]
    comps = {c["machine_id"]: c for c in d["computers"]}
    assert set(comps) == {OLD, NEW}
    assert comps[OLD]["registered"] and not comps[NEW]["registered"]
    assert isinstance(d["emails"], list)


def test_customer_unknown_email(client):
    r = client.get(f"{BASE_URL}/api/admin/customer", params={"email": "TEST_nobody_xyz@example.com"})
    assert r.status_code == 200
    d = r.json()
    assert d["user"] is None and d["licenses"] == [] and d["computers"] == []


# Notes persistence
def test_notes_persist(client):
    r = client.put(f"{BASE_URL}/api/admin/customer/notes", json={"email": EMAIL, "notes": "TEST_note api"})
    assert r.status_code == 200 and r.json()["success"]
    d = client.get(f"{BASE_URL}/api/admin/customer", params={"email": EMAIL}).json()
    assert d["notes"] == "TEST_note api" and d["notes_updated_at"]
    assert client.put(f"{BASE_URL}/api/admin/customer/notes", json={"notes": "x"}).status_code == 400


# Move validation
def test_move_validation(client):
    assert client.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY}).status_code == 400
    assert client.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": "TEST-NOPE-9999", "machine_id": NEW}).status_code == 404
    assert client.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY, "machine_id": OLD}).status_code == 400


# Move -> verify -> move back
def test_move_and_back(client):
    r = client.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY, "machine_id": NEW})
    assert r.status_code == 200 and r.json()["retired"] == OLD
    u = _usage(client)
    assert u[NEW]["registered"] and not u[NEW]["other_computer"]
    assert u[OLD]["retired"] and not u[OLD]["other_computer"] and not u[OLD]["registered"]
    d = client.get(f"{BASE_URL}/api/admin/customer", params={"email": EMAIL}).json()
    comps = {c["machine_id"]: c for c in d["computers"]}
    assert comps[OLD]["retired"] and comps[NEW]["registered"]
    # move back
    r = client.post(f"{BASE_URL}/api/admin/licenses/move", json={"license_key": KEY, "machine_id": OLD})
    assert r.status_code == 200
    u = _usage(client)
    assert u[OLD]["registered"] and not u[OLD]["retired"]
    assert u[NEW]["retired"] and not u[NEW]["other_computer"]
