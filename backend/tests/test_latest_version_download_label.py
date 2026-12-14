# Latest release metadata for the website Download button (version, file name, size, sha256)
import os
import re
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


def test_latest_version_fields():
    r = requests.get(f"{BASE_URL}/api/latest-version", timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert d["version"] == "1.7.10"
    assert d["file_name"] == "Obsidian-Cinema-Setup-v1.7.10.zip"
    assert d["size_bytes"] == 120699067
    assert isinstance(d["sha256"], str) and re.fullmatch(r"[0-9a-f]{64}", d["sha256"])
    assert d["published_at"]
    assert round(d["size_bytes"] / 1048576) == 115


def test_download_windows_redirects_to_same_file():
    r = requests.get(f"{BASE_URL}/api/download/windows", allow_redirects=False, timeout=20)
    assert r.status_code in (302, 307)
    assert r.headers["location"].endswith("Obsidian-Cinema-Setup-v1.7.10.zip")
