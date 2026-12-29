# v1.8.0 iter84: 12-language UI check with simulated Electron. exec'd inside browser_automation.
# open_lang(browser, BASE, lang, n_movies) -> (ctx, page); scan(page, name, sel) -> segs + overflow; leftovers(lang, segs) -> English text left untranslated
import json, re
DICTS = json.load(open('/tmp/dicts.json'))
GEN = ["Action", "Science Fiction", "Drama", "Comedy", "Horror"]

def mk(i):
    return {"id": "m%d" % i, "title": "TEST_Movie%d" % i, "tmdb_title": "TEST_Movie%d" % i, "tmdb_id": 1000 + i, "year": 1990 + i,
            "release_date": "2026-12-29", "overview": "x", "poster_path": None, "keywords": [], "collection_id": None, "date_checked": True,
            "genres": [GEN[(i - 1) % 5]], "file_path": "D:/Movies/TEST_Movie%d.mkv" % i, "file_name": "TEST_Movie%d.mkv" % i, "media_type": "movie",
            "rating": 7.5, "runtime": 1200 if i == 1 else 110, "cast": [{"name": "Actor A", "character": "Role"}], "added_at": 1767000000000, "meta_lang": "x"}

def make_init(lang, n):
    lib = [mk(i) for i in range(1, n + 1)]
    return """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_language_tip_seen','1');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
if (!sessionStorage.getItem('TEST_init')) { sessionStorage.setItem('TEST_init','1'); localStorage.setItem('obsidian_cinema_language','%s'); localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(%s)); }
const LIB = %s;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true, pathExists: async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=>true});
""" % (lang, json.dumps(lib), json.dumps(lib))

OVF = """(sel) => { const root = document.querySelector(sel); if(!root) return ['NOROOT']; const rr = root.getBoundingClientRect(); const out=[];
 root.querySelectorAll('*').forEach(el => { const cs = getComputedStyle(el); const txt=(el.innerText||'').trim(); if(!txt || el.children.length>3 || el.classList.contains('sr-only')) return;
  if (cs.display==='none' || cs.visibility==='hidden') return;
  if ((cs.overflowX==='hidden'||cs.overflowX==='clip'||cs.textOverflow==='ellipsis') && el.scrollWidth > el.clientWidth+2) out.push('CLIP:'+txt.slice(0,60));
  const r = el.getBoundingClientRect(); if (r.width>0 && r.height>0 && (r.right > rr.right+1 || r.left < rr.left-1)) out.push('OUT:'+txt.slice(0,60)); });
 return [...new Set(out)].slice(0,20); }"""
SEGS = """(sel) => { const root=document.querySelector(sel); if(!root) return []; return [...new Set(root.innerText.split('\\n').map(s=>s.trim()).filter(Boolean))]; }"""
ALLOW = re.compile(r"^(Obsidian Cinema.*|Obsidian|Cinema|TMDB|Pro|Binge Clock:?|TEST_.*|Actor A|Role|English|Deutsch|Español|Français|Українська|Português.*|Italiano|Polski|Nederlands|Русский|简体中文|日本語|IMDb|PDF|CSV|JSON|v?\d[\d.\s,:/%x-]*|.*\.mkv|D:/Movies.*|[A-Z]{2}|TEST-XXXX|Windows|Ctrl.*|Esc|Enter)$")

def leftovers(lang, segs):
    d = DICTS[lang]; out = []
    for s in segs:
        if ALLOW.match(s):
            continue
        if s in d and d[s] != s:
            out.append(s)
        elif lang in ("ru", "zh", "ja") and re.search(r"[A-Za-z]{3,}\s+[A-Za-z]{3,}", s) and not re.search(r"[\u0400-\u04ff\u3040-\u30ff\u4e00-\u9fff]", s):
            out.append("ASCII?:" + s)
    return out

async def open_lang(browser, BASE, lang, n=5, w=1920, h=1080):
    ctx = await browser.new_context(viewport={"width": w, "height": h})
    await ctx.add_init_script(make_init(lang, n))
    async def tm(route):
        await route.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0,"genres":[]}')
    await ctx.route("**/api.themoviedb.org/**", tm)
    p = await ctx.new_page()
    p.on("pageerror", lambda e: print("PAGEERROR", lang, str(e)[:200]))
    await p.goto(BASE + "/settings#/"); await p.wait_for_timeout(3500)
    return ctx, p

async def scan(p, lang, name, sel, shot=True):
    segs = await p.evaluate(SEGS, sel); ov = await p.evaluate(OVF, sel)
    lo = leftovers(lang, segs)
    print(f"[{lang}:{name}] segs={len(segs)} LEFTOVER={lo[:25]} OVF={ov}")
    if shot:
        await p.screenshot(path=f".screenshots/i84_{lang}_{name}.jpg", quality=40, full_page=False)
    return segs

async def run_screens(browser, BASE, lang, tour_steps=3):
    ctx, p = await open_lang(browser, BASE, lang, 5)
    try:
        print("URL", p.url)
        await scan(p, lang, "library", "main")
        await scan(p, lang, "sidebar", '[data-testid="sidebar"]', shot=False)
        try:
            await p.locator('[data-testid="library-tools-btn"]').first.click(timeout=6000); await p.wait_for_timeout(700)
            await scan(p, lang, "tools", '[data-testid="library-tools-menu"]')
            await p.keyboard.press("Escape"); await p.wait_for_timeout(400)
        except Exception as e: print("tools err", str(e)[:150])
        try:
            await p.locator('[data-testid="movie-card-m1"]').click(position={"x": 30, "y": 100}, timeout=6000); await p.wait_for_timeout(1200)
            await scan(p, lang, "detail", '[data-testid="movie-detail-card"]')
            await p.keyboard.press("Escape"); await p.wait_for_timeout(400)
        except Exception as e: print("detail err", str(e)[:150])
        for name, route, sel in [("settings", "#/settings", "main"), ("stats", "#/stats", '[data-testid="stats-page"]')]:
            await p.goto(BASE + "/settings" + route); await p.wait_for_timeout(2500)
            await scan(p, lang, name, sel)
        try:
            print("replay btn count", await p.locator('[data-testid="settings-replay-tour-btn"]').count()); await p.evaluate("window.dispatchEvent(new Event('obsidian-open-tour'))"); await p.wait_for_timeout(900)
            for i in range(tour_steps):
                await scan(p, lang, "tour%d" % i, '[data-testid="whats-new-tour"]', shot=(i == 1))
                nx = p.locator('[data-testid="tour-next-btn"]')
                if not await nx.count() or not await nx.is_visible(): break
                await nx.click(); await p.wait_for_timeout(500)
        except Exception as e: print("tour err", str(e)[:150])
    finally:
        await ctx.close()

# WEBSITE (no Electron): landing + signed-in dashboard (cookie session_token=test_mover_session_token)
async def web_page(browser, BASE, lang, signed_in=False, w=1920, h=1080):
    ctx = await browser.new_context(viewport={"width": w, "height": h})
    await ctx.add_init_script("localStorage.setItem('obsidian_cinema_language','%s');localStorage.setItem('obsidian_cinema_language_tip_seen','1');" % lang)
    if signed_in:
        host = BASE.split("//")[1].split("/")[0]
        await ctx.add_cookies([{"name": "session_token", "value": "test_mover_session_token", "domain": host, "path": "/", "secure": True, "httpOnly": True}])
    p = await ctx.new_page()
    p.on("pageerror", lambda e: print("PAGEERROR", lang, str(e)[:200]))
    return ctx, p
