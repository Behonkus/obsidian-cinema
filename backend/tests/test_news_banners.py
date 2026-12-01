# In-app News Banners: admin CRUD, validation, public targeting
import os
import uuid
from datetime import datetime, timedelta, timezone

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
ADMIN = {"Authorization": "Bearer test_admin_session_token"}
LIC = "TEST-REVOKE-0001"  # tester@example.com

created = []


def _mk(**kw):
    body = {"title": f"TEST_banner_{uuid.uuid4().hex[:6]}", "message": "hello", "tone": "announce"}
    body.update(kw)
    r = requests.post(f"{BASE_URL}/api/admin/banners", json=body, headers=ADMIN)
    assert r.status_code == 200, r.text
    d = r.json()
    created.append(d["id"])
    return d


def _active(**kw):
    q = {"machine_id": "TEST_m", "version": "1.7.5", "is_pro": False, "license_key": None}
    q.update(kw)
    r = requests.post(f"{BASE_URL}/api/banners/active", json=q)
    assert r.status_code == 200
    return {b["id"]: b for b in r.json()["banners"]}


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    for bid in created:
        requests.delete(f"{BASE_URL}/api/admin/banners/{bid}", headers=ADMIN)


# Auth
@pytest.mark.parametrize("method,path", [("get", "/api/admin/banners"), ("post", "/api/admin/banners"),
                                         ("put", "/api/admin/banners/x"), ("delete", "/api/admin/banners/x")])
def test_requires_admin(method, path):
    r = getattr(requests, method)(f"{BASE_URL}{path}", json={"title": "TEST_x"})
    assert r.status_code == 401


# Validation
@pytest.mark.parametrize("body", [
    {"title": ""}, {"title": "x" * 81}, {"title": "TEST_a", "button_url": "http://x.com"},
    {"title": "TEST_a", "target": "older", "target_version": "1.7"}, {"title": "TEST_a", "target": "emails", "target_emails": []},
    {"title": "TEST_a", "tone": "bogus"}, {"title": "TEST_a", "target": "bogus"},
])
def test_validation(body):
    r = requests.post(f"{BASE_URL}/api/admin/banners", json=body, headers=ADMIN)
    assert r.status_code == 422, r.text


# CRUD
def test_crud_flow():
    d = _mk(target="emails", target_emails=["B@x.com", "b@x.com ", "a@x.com"], button_url="https://a.com", button_label="Go")
    assert d["target_emails"] == ["a@x.com", "b@x.com"]
    assert "_id" not in d
    lst = requests.get(f"{BASE_URL}/api/admin/banners", headers=ADMIN).json()["banners"]
    assert any(b["id"] == d["id"] for b in lst)
    upd = {**d, "title": "TEST_updated", "active": False}
    r = requests.put(f"{BASE_URL}/api/admin/banners/{d['id']}", json=upd, headers=ADMIN)
    assert r.status_code == 200 and r.json()["title"] == "TEST_updated" and r.json()["active"] is False
    assert r.json()["created_at"] == d["created_at"]
    r = requests.put(f"{BASE_URL}/api/admin/banners/nonexistent", json=upd, headers=ADMIN)
    assert r.status_code == 404
    r = requests.delete(f"{BASE_URL}/api/admin/banners/{d['id']}", headers=ADMIN)
    assert r.status_code == 200
    lst = requests.get(f"{BASE_URL}/api/admin/banners", headers=ADMIN).json()["banners"]
    assert not any(b["id"] == d["id"] for b in lst)


# Targeting
def test_targeting():
    now = datetime.now(timezone.utc)
    all_b = _mk(target="all")
    pro = _mk(target="pro")
    free = _mk(target="free")
    older = _mk(target="older", target_version="1.8.0")
    em = _mk(target="emails", target_emails=["Tester@Example.com"])
    em_other = _mk(target="emails", target_emails=["nobody@example.com"])
    paused = _mk(active=False)
    future = _mk(starts_at=(now + timedelta(days=1)).isoformat())
    expired = _mk(ends_at=(now - timedelta(days=1)).isoformat())
    window = _mk(starts_at=(now - timedelta(hours=1)).isoformat(), ends_at=(now + timedelta(hours=1)).isoformat())

    free_user = _active(version="1.7.5", is_pro=False)
    assert all_b["id"] in free_user and free["id"] in free_user and older["id"] in free_user and window["id"] in free_user
    for b in (pro, em, em_other, paused, future, expired):
        assert b["id"] not in free_user
    assert set(free_user[all_b["id"]].keys()) == {"id", "title", "message", "tone", "button_label", "button_url", "dismissible"}

    pro_user = _active(version="1.8.0", is_pro=True, license_key=LIC)
    assert pro["id"] in pro_user and em["id"] in pro_user and all_b["id"] in pro_user
    for b in (free, older, em_other, paused, future, expired):
        assert b["id"] not in pro_user

    newer = _active(version="1.10.0")
    assert older["id"] not in newer  # numeric compare not lexical
    bad_key = _active(license_key="TEST-NOPE-9999")
    assert em["id"] not in bad_key
