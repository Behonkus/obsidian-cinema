# 1.7.9 launch shots: refreshed guide screenshots + website promo images (run inside the screenshot tool with `page`).
import sys, json, importlib, time
sys.path.insert(0, '/app/tests')
import auto_match_harness as H
importlib.reload(H)

URL = open('/app/frontend/.env').read().split('REACT_APP_BACKEND_URL=')[1].split()[0] + "/#/"
OUT = "/app/docs/guide_screenshots/"
PROMO = "/app/frontend/public/promo/"
DATA = json.load(open('/app/docs/guide_sample_library.json'))
CATS = DATA['cats']
DIRS = tuple(CATS.keys())
IMG = "https://static.prod-images.emergentagent.com/jobs/2ff8f579-4e90-4c18-854e-f3fd4c43af64/images/"
NOW = int(time.time() * 1000)

# Fictional franchises, story tags and an On-this-day title for the sample library
FR = {
    "gm11": (5001, "The Meridian Saga"), "gm3": (5001, "The Meridian Saga"),
    "g27205": (5002, "Neon Drift Collection"),
    "g129": (5003, "Skywhale Collection"),
    "gm5": (5004, "Redline Collection"), "gm7": (5004, "Redline Collection"),
}
TAGS = {
    "gm2": ["lighthouse", "ocean", "storm", "island"], "gm9": ["ocean", "beach", "summer", "coming of age"],
    "gd1": ["ocean", "coral reef", "shark", "underwater"], "g129": ["whale", "flying", "sky", "friendship"],
    "gm5": ["car chase", "street racing", "heist"], "gm7": ["heist", "bank robbery", "casino"],
    "g27205": ["cyberpunk", "courier", "memory"], "gm4": ["space", "astronaut", "space station"],
}
LIB = []
for m in DATA['lib']:
    m = dict(m)
    m.setdefault('keywords', TAGS.get(m['id'], []))
    if m.get('media_type') != 'tv':
        cid, cname = FR.get(m['id'], (None, None))
        m['collection_id'], m['collection_name'] = cid, cname
    LIB.append(m)
today = time.strftime('%m-%d')
for m in LIB:
    if m['id'] == 'gm8':
        m['release_date'] = '2018-' + today

def part(pid, title, date, poster=None):
    return {"id": pid, "title": title, "release_date": date, "poster_path": poster}

tm = {m['id']: m for m in LIB}
def own(gid):
    m = tm[gid]
    return part(m['tmdb_id'], m['title'], m['release_date'], m['poster_path'])

CACHE = {
    5001: {"name": "The Meridian Saga", "fetched_at": NOW, "parts": [own("gm11"), own("gm3"), part(7001, "Meridian Rising", "2025-10-03", IMG + "c0bb75b123da9cc473efaed95a27ad23fb285c08ee405d72192eb09a83059cd5.jpeg")]},
    5002: {"name": "Neon Drift Collection", "fetched_at": NOW, "parts": [own("g27205"), part(7002, "Neon Drift: Overdrive", "2027-07-16", IMG + "30c5e087440a7248e21c44455181c2fe9168ae80fc0a2a64e775bb5d47bc2c1d.jpeg")]},
    5003: {"name": "Skywhale Collection", "fetched_at": NOW, "parts": [own("g129"), part(7003, "Skywhale 2", "2024-12-13", IMG + "73c2eb781878e36cc41c99d7c750d1d9d22c0da0a7e4d0e55cb46a2c82e2764f.jpeg")]},
    5004: {"name": "Redline Collection", "fetched_at": NOW, "parts": sorted([own("gm5"), own("gm7")], key=lambda p: p["release_date"])},
}

EXTRA = """
  localStorage.setItem('obsidian_cinema_dir_categories', %s);
  localStorage.setItem('obsidian_cinema_last_seen_version', '%s');
  localStorage.setItem('obsidian_cinema_effects', 'full');
  localStorage.setItem('obsidian_cinema_milestone', '100000');
  localStorage.setItem('obsidian_cinema_tmdb_key', '3f9c2a7e5b1d4c8a9e6f0b2d7a4c1e85');
  localStorage.setItem('obsidian_cinema_franchise_cache', %s);
  localStorage.setItem('obsidian_cinema_drive_names', JSON.stringify({'D:\\\\': 'Main 8TB drive', 'E:\\\\': 'Blue USB'}));
  document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '[data-testid=daily-quote]{visibility:hidden !important}'; document.head.appendChild(st); });
  if (!localStorage.getItem('obsidian_cinema_favorites')) localStorage.setItem('obsidian_cinema_favorites', JSON.stringify(['g27205', 'g129', 'g1396']));
""" % (json.dumps(json.dumps(CATS)), H.VERSION, json.dumps(json.dumps(CACHE)))


async def ctx_for(browser, w=1440, h=900):
    ctx = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1.5)
    await ctx.add_init_script(H.init_script(lib=LIB, key=False, auto="off", scan=[], dirs=DIRS))
    await ctx.add_init_script(EXTRA)
    p = await ctx.new_page()
    return ctx, p


async def settle(p, ms=2500):
    await p.wait_for_timeout(ms)
    await p.evaluate("document.querySelectorAll('[data-sonner-toaster]').forEach(e => e.style.display = 'none')")
    await p.evaluate("document.querySelectorAll('[data-testid=daily-quote]').forEach(e => e.style.visibility = 'hidden')")
    await p.mouse.move(5, 5)
    await p.wait_for_timeout(400)


async def shot_el(p, sel, path, **kw):
    b = await p.locator(sel).first.bounding_box(timeout=8000)
    print(sel, b)
    await p.screenshot(path=path, clip=b, **kw) if b else await p.screenshot(path=path, **kw)


async def run(page):
    browser = page.context.browser
    done = []
    try:
        return await _run(page, browser, done)
    except Exception as e:
        return done + ["ERR " + str(e)[:200]]


async def _run(page, browser, done):
    ctx, p = await ctx_for(browser)
    await p.goto(URL); await settle(p, 4500)
    await p.screenshot(path=OUT + "04-library.png"); done.append("04")
    # franchise vault
    for _ in range(3):
        await p.click('[data-testid=library-tools-btn]', force=True); await p.wait_for_timeout(700)
        if await p.locator('[data-testid=franchise-vault-btn]').count():
            await p.click('[data-testid=franchise-vault-btn]'); break
    await p.wait_for_timeout(1500)
    V = '[data-testid=franchise-vault]'
    await p.evaluate("document.querySelector('[data-testid=franchise-tile-5001]').click()"); await p.wait_for_timeout(1200)
    await shot_el(p, V, OUT + "11-franchise-detail.png"); done.append("11")
    await p.evaluate("document.querySelector('[data-testid=franchise-back-btn]').click()"); await p.wait_for_timeout(1200)
    await shot_el(p, V, OUT + "09-franchise-vault.png"); done.append("09")
    await shot_el(p, V, PROMO + "franchise-vault.jpg", type="jpeg", quality=85); done.append("promo-vault")
    await p.keyboard.press('Escape'); await p.wait_for_timeout(800)
    # details
    await p.click('[data-testid=movie-card-g27205]', position={"x": 40, "y": 60}); await p.wait_for_timeout(2500)
    await p.mouse.move(5, 5); await p.wait_for_timeout(300)
    await p.screenshot(path=OUT + "05-details.png"); done.append("05")
    await p.click('[data-testid=detail-close-x]'); await p.wait_for_timeout(600)
    # smart search
    if not await p.locator('[data-testid=smart-search-toggle][aria-pressed=true]').count():
        await p.click('[data-testid=smart-search-toggle]')
    await p.fill('[data-testid=movie-search-input]', 'ocean'); await settle(p, 1500)
    await p.screenshot(path=OUT + "10-smart-search.png"); done.append("10")
    await p.screenshot(path=PROMO + "smart-search.jpg", type="jpeg", quality=82); done.append("promo-smart")
    await p.fill('[data-testid=movie-search-input]', ''); await p.click('[data-testid=smart-search-toggle]'); await p.wait_for_timeout(500)
    # stats
    await p.goto(URL.replace('#/', '#/stats')); await settle(p, 5000)
    await p.screenshot(path=OUT + "08-stats.png"); done.append("08")
    await ctx.close()
    return done
