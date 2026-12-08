# Changelog 1.7.8 Throwback Video Mode spotlight + promo image
import os
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


def _entry():
    r = requests.get(f"{BASE_URL}/api/changelog", timeout=20)
    assert r.status_code == 200
    data = r.json()
    entries = data if isinstance(data, list) else (data.get('releases') or data.get('changelog') or data.get('entries') or data.get('versions'))
    for e in entries:
        if e.get('version') == '1.7.8':
            return e
    raise AssertionError('1.7.8 not in changelog')


def test_spotlight_throwback():
    e = _entry()
    spot = e.get('spotlight') or []
    item = [s for s in spot if s.get('title') == 'Throwback Video Mode']
    assert item, spot
    assert item[0]['image'] == '/promo/video-store.jpg'
    assert 'charged' in item[0]['text'].lower()


def test_no_rewind_video_text():
    e = _entry()
    assert 'rewind video' not in str(e).lower()


def test_promo_image_loads():
    r = requests.get(f"{BASE_URL}/promo/video-store.jpg", timeout=20)
    assert r.status_code == 200
    assert r.headers.get('content-type', '').startswith('image/')
    assert len(r.content) > 10000
