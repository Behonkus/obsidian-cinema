# iter62: plurals (Intl.PluralRules), locale numbers, translated TMDB genres (tg) and Stats polish. exec'd in browser_automation with LANG set
import json, time
NOW = int(time.time() * 1000)
LIB = []
for i in range(1, 22):
    g = []
    if i == 1: g.append("Horror")
    if i <= 4: g.append("Action")
    if i <= 5: g.append("Drama")
    if i in (2, 3): g.append("Kaiju")
    g.append("Comedy")
    LIB.append({"id": "m%d" % i, "title": "Film %02d" % i, "tmdb_id": 1000 + i, "year": 1980 + i, "overview": "x",
                "poster_path": "https://image.tmdb.org/t/p/w500/p%d.jpg" % i, "genres": g, "file_path": "D:/Movies/Film%02d.mkv" % i,
                "media_type": "movie", "director": "Ridley Scott" if i <= 5 else "Dir %d" % i,
                "cast": [{"name": "Tom Hanks", "character": "C"}] if i <= 5 else [{"name": "Actor %d" % i, "character": "C"}],
                "rating": [7.5, 8.0, 9.0, 7.2, 8.4, 7.0][i % 6], "runtime": 3000, "added_at": NOW - i * 3600e3})
for i in range(1, 13):
    LIB.append({"id": "x%d" % i, "title": "Loose %02d" % i, "file_name": "Loose %02d.mkv" % i, "file_path": "D:/Movies/Loose%02d.mkv" % i, "media_type": "movie", "added_at": 1})
INIT = """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
if (!sessionStorage.getItem('oc_init')) { sessionStorage.setItem('oc_init','1'); %s }
const LIB = %s;
const os = Storage.prototype.setItem;
Storage.prototype.setItem = function(k,v){ if (k==='obsidian_cinema_local_dirs' && v==='[]') return; return os.call(this,k,v); };
let CUR = JSON.parse(sessionStorage.getItem('oc_lib') || 'null') || LIB;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(CUR), libraryWriteSync:(s)=>{ try{CUR=JSON.parse(s);sessionStorage.setItem('oc_lib',s);}catch(e){} return true;}, libraryWrite:async(s)=>{ try{CUR=JSON.parse(s);sessionStorage.setItem('oc_lib',s);}catch(e){} return true;}};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % ((("localStorage.setItem('obsidian_cinema_language','%s');" % LANG) if LANG != 'en' else "localStorage.removeItem('obsidian_cinema_language');") + "localStorage.removeItem('obsidian_cinema_lobby_fx');sessionStorage.removeItem('oc_lib');", json.dumps(LIB))
R = {}
ERRS = []
page.on("pageerror", lambda e: ERRS.append(str(e)))

async def esc():
    await page.keyboard.press("Escape"); await page.wait_for_timeout(400)

async def step(name, coro):
    try:
        R[name] = await coro()
    except Exception as e:
        R[name] = "ERROR " + str(e)[:200]
        await esc(); await esc()

async def lib_text(sel):
    loc = page.locator(sel)
    return (await loc.first.inner_text()) if await loc.count() else None

async def run_all():
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[]}'))
    await page.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    await page.reload(); await page.wait_for_timeout(4500)
    base = page.url.split('#')[0]
    R['numfmt'] = await page.evaluate("[(3000).toLocaleString(), (7.5).toLocaleString(), document.documentElement.lang]")

    async def cards():
        return {"m1_card": (await page.locator('[data-testid="movie-card-m1"]').inner_text())[:200],
                "count": await page.locator('[data-testid^="movie-card-"]').count()}
    await step('cards', cards)

    async def lobby():
        await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1200)
        out = {"start_default": await page.locator('[data-testid="lobby-picker-start"]').inner_text()}
        for g in ["horror", "action", "drama", "comedy", "kaiju"]:
            loc = page.locator('[data-testid="lobby-playlist-genre-%s"]' % g)
            if await loc.count():
                out["label_" + g] = (await loc.inner_text()).replace("\n", " ")
                await loc.click(); await page.wait_for_timeout(300)
                out["start_" + g] = await page.locator('[data-testid="lobby-picker-start"]').inner_text()
        await esc(); await esc()
        return out
    await step('lobby', lobby)

    async def genre_filter():
        await page.locator('[data-testid="genre-dropdown"]').click(); await page.wait_for_timeout(600)
        items = await page.locator('[role="menuitem"]').all_inner_texts()
        dot = await page.locator('[data-testid="genre-filter-dot-Action"]').evaluate("e => getComputedStyle(e).backgroundColor")
        await page.locator('[role="menuitem"]').filter(has=page.locator('[data-testid="genre-filter-dot-Action"]')).click(); await page.wait_for_timeout(1200)
        label = await page.locator('[data-testid="genre-dropdown"]').inner_text()
        ids = await page.locator('[data-testid^="movie-card-"]').evaluate_all("els => els.map(e => e.dataset.testid)")
        await page.locator('[data-testid="genre-dropdown"]').click(); await page.wait_for_timeout(500)
        await page.locator('[role="menuitem"]').filter(has=page.locator('[data-testid="genre-filter-dot-Kaiju"]')).click(); await page.wait_for_timeout(1200)
        ids2 = await page.locator('[data-testid^="movie-card-"]').evaluate_all("els => els.map(e => e.dataset.testid)")
        await page.locator('[data-testid="genre-dropdown"]').click(); await page.wait_for_timeout(500)
        await page.locator('[role="menuitem"]').nth(1).click(); await page.wait_for_timeout(1000)
        return {"items": [i.replace("\n", " ") for i in items], "action_dot": dot, "label": label, "action_cards": sorted(ids), "kaiju_cards": sorted(ids2),
                "after_clear": await page.locator('[data-testid^="movie-card-"]').count()}
    await step('genre_filter', genre_filter)

    async def detail_chips():
        await page.locator('[data-testid="movie-card-m1"]').click(); await page.wait_for_timeout(1200)
        chips = await page.locator('[data-testid^="genre-chip-"]').evaluate_all("els => els.map(e => [e.dataset.testid, e.innerText.trim(), getComputedStyle(e).color])")
        await page.locator('[data-testid="remove-genre-Horror"]').click(); await page.wait_for_timeout(800)
        chips2 = await page.locator('[data-testid^="genre-chip-"]').evaluate_all("els => els.map(e => e.dataset.testid)")
        await page.wait_for_timeout(2500)
        stored = await page.evaluate("(()=>{const l=JSON.parse(sessionStorage.getItem('oc_lib')||'null'); return l ? l.find(m=>m.id==='m1').genres : 'not-written'})()")
        await esc(); await esc()
        return {"chips": chips, "after_remove": chips2, "stored": stored}
    await step('detail_chips', detail_chips)

    async def genre_manager():
        await page.locator('[data-testid="library-tools-btn"]').click(); await page.wait_for_timeout(600)
        await page.locator('[data-testid="genre-manager-btn"]').click(); await page.wait_for_timeout(1000)
        rows = await page.locator('[data-testid="genre-list"] [data-testid^="genre-row-"]').all_inner_texts()
        counts = {}
        for g in ["Action", "Drama", "Comedy", "Kaiju"]:
            loc = page.locator('[data-testid="genre-count-%s"]' % g)
            counts[g] = await loc.inner_text() if await loc.count() else None
        # rename Kaiju -> TEST_Monster
        await page.locator('[data-testid="genre-row-Kaiju"]').hover()
        await page.locator('[data-testid="genre-rename-btn-Kaiju"]').click(); await page.wait_for_timeout(300)
        prefill = await page.locator('[data-testid="genre-rename-input-Kaiju"]').input_value()
        await page.locator('[data-testid="genre-rename-input-Kaiju"]').fill("TEST_Monster")
        await page.locator('[data-testid="genre-rename-save-Kaiju"]').click(); await page.wait_for_timeout(800)
        renamed = await page.locator('[data-testid="genre-row-TEST_Monster"]').count()
        # merge via dropdown TEST_Monster -> Action
        await page.locator('[data-testid="genre-row-TEST_Monster"]').hover()
        await page.locator('[data-testid="genre-merge-btn-TEST_Monster"]').click(); await page.wait_for_timeout(500)
        merge_items = await page.locator('[data-testid^="genre-merge-into-TEST_Monster-"]').all_inner_texts()
        await page.locator('[data-testid="genre-merge-into-TEST_Monster-Action"]').click(force=True); await page.wait_for_timeout(800)
        after_counts = {g: (await page.locator('[data-testid="genre-count-%s"]' % g).inner_text()) if await page.locator('[data-testid="genre-count-%s"]' % g).count() else None for g in ["Action", "TEST_Monster", "Horror"]}
        await page.wait_for_timeout(2500)
        # rename Drama prefill + merge-label
        await page.locator('[data-testid="genre-row-Drama"]').hover()
        await page.locator('[data-testid="genre-rename-btn-Drama"]').click(); await page.wait_for_timeout(300)
        dprefill = await page.locator('[data-testid="genre-rename-input-Drama"]').input_value()
        await page.locator('[data-testid="genre-rename-input-Drama"]').fill("Action")
        merge_label = await page.locator('[data-testid="genre-rename-save-Drama"]').inner_text()
        stored = await page.evaluate("(()=>{const l=JSON.parse(sessionStorage.getItem('oc_lib')||'null'); return l ? [l.find(m=>m.id==='m2').genres, l.find(m=>m.id==='m1').genres] : 'not-written'})()")
        await esc(); await esc()
        return {"rows": [r.replace("\n", " ") for r in rows], "counts": counts, "kaiju_prefill": prefill, "renamed_row": renamed, "drama_prefill": dprefill,
                "merge_save_label": merge_label, "merge_items": merge_items, "after_merge_counts": after_counts, "stored_m2_m1": stored}
    await step('genre_manager', genre_manager)

    async def stats():
        await page.goto(base + '#/stats'); await page.wait_for_timeout(2500)
        for y in range(0, 12000, 600):
            await page.mouse.wheel(0, 600); await page.wait_for_timeout(120)
        await page.wait_for_timeout(2500)
        out = {}
        for tid in ["avg-movie-age", "marathon-mode", "rating-personality", "binge-score"]:
            out[tid] = (await lib_text('[data-testid="%s"]' % tid) or "").replace("\n", " | ")
        out["type_hours"] = await lib_text('[data-testid="type-stat-movies-hours"]')
        out["type_titles"] = await lib_text('[data-testid="type-stat-movies-titles"]')
        out["type_sub"] = await lib_text('[data-testid="type-stat-movies-sub"]')
        txt = await page.locator('[data-testid="stats-page"]').inner_text()
        out["top_cards"] = txt[:500].replace("\n", " | ")
        i = txt.find("Genre") if LANG in ("en", "de", "fr", "es") else txt.find("Жанр")
        out["genre_section"] = txt[i:i + 400].replace("\n", " | ") if i >= 0 else None
        out["badges"] = await page.evaluate("[...document.querySelectorAll('[data-testid=stats-page] .text-emerald-400, [data-testid=stats-page] [class*=badge], [data-testid=stats-page] .text-\\\\[10px\\\\]')].map(e=>e.innerText).filter(t=>/\\d/.test(t)).slice(0,30)")
        rows = page.locator('[data-testid^="health-row-"]')
        out["health_testids"] = await rows.evaluate_all("els => els.map(e => e.dataset.testid)")
        # expand the row with 12 movies (missing posters)
        for k in range(await rows.count()):
            t = await rows.nth(k).inner_text()
            if t.strip().split("\n")[-2:][0].strip() == "12" or "12\n" in t:
                await rows.nth(k).click(); await page.wait_for_timeout(500); break
        btn = page.locator('[data-testid^="health-list-"] button')
        out["show_all"] = await btn.first.inner_text() if await btn.count() else None
        out["director_range"] = (await lib_text('[data-testid="director-range"]') or "")[:200].replace("\n", " | ")
        out["chameleon0"] = (await lib_text('[data-testid="chameleon-actor-0"]') or "").replace("\n", " | ")
        await page.screenshot(path=".screenshots/iter62_stats_%s.jpg" % LANG, quality=40, full_page=False)
        return out
    await step('stats', stats)

    async def settings():
        await page.goto(base + '#/settings'); await page.wait_for_timeout(2500)
        txt = await page.locator('main').inner_text()
        import re
        m = re.findall(r"[^\n]*(?:5[.,\u202f\u00a0 ]?000|lighter|leichter|легш|allég|ligeros|5000)[^\n]*", txt)
        return {"auto_hint": m[:5]}
    await step('settings', settings)
    R['errors'] = ERRS
    return R
