# Release 1.7.8 materials: changelog spotlight/highlights, promo + store assets
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')

STORE_ASSETS = ["choco_bricks", "clip_strip", "giant_bar", "gumball", "lolli_jar", "malt_moons", "popcorn_tub",
                "prop_rose", "prop_towel", "red_reels", "roach_dance", "roach_sing", "roach_top", "roach_towel",
                "roach_wave", "soda_fridge", "sour_wormz"]


def _entries():
    r = requests.get(f"{BASE_URL}/api/changelog", timeout=20)
    assert r.status_code == 200
    data = r.json()
    return data if isinstance(data, list) else (data.get('releases') or data.get('changelog') or data.get('entries') or data.get('versions'))


# Changelog newest entry
def test_newest_is_178():
    e = _entries()[0]
    assert e['version'] == '1.7.8'


def test_spotlight_two_items():
    e = _entries()[0]
    titles = [s.get('title') for s in e.get('spotlight') or []]
    assert titles == ['Throwback Video Mode', 'The Roach Choir'] or sorted(titles) == sorted(['Throwback Video Mode', 'The Roach Choir']), titles
    choir = [s for s in e['spotlight'] if s['title'] == 'The Roach Choir'][0]
    assert choir['image'] == '/promo/roach-choir.jpg'


def test_eight_highlights():
    e = _entries()[0]
    assert len(e.get('highlights') or []) == 8, e.get('highlights')


def test_no_prices_in_changelog():
    e = _entries()[0]
    s = str(e)
    import re
    assert not re.search(r"\$\d", s), s


# Static assets
@pytest.mark.parametrize("path", ["/promo/roach-choir.jpg", "/promo/video-store.jpg"] + [f"/store/{a}.webp" for a in STORE_ASSETS])
def test_asset_loads(path):
    r = requests.get(f"{BASE_URL}{path}", timeout=20)
    assert r.status_code == 200, path
    assert r.headers.get('content-type', '').startswith('image/'), (path, r.headers.get('content-type'))
    assert len(r.content) > 1000
