# iter60: i18n retest + functional regressions from tr() wrapping identifier strings (exec'd in browser_automation with LANG set)
import json, time
NOW = int(time.time() * 1000)
LIB = [
 {"id":"m1","title":"Alien","tmdb_title":"Alien","tmdb_id":348,"year":1979,"overview":"English text","poster_path":"https://image.tmdb.org/t/p/w500/a.jpg","genres":["Horror"],"file_path":"D:/Movies/Alien.mkv","media_type":"movie","director":"Ridley Scott","cast":[{"name":"Sigourney Weaver","character":"Ripley"}],"rating":8.5,"runtime":117,"meta_lang":LANG,"added_at":NOW-3600e3},
 {"id":"m2","title":"Gladiator","tmdb_id":98,"year":2000,"poster_path":"https://image.tmdb.org/t/p/w500/g.jpg","genres":["Action"],"file_path":"D:/Movies/Gladiator.mkv","media_type":"movie","director":"Ridley Scott","cast":[{"name":"Russell Crowe","character":"Maximus"}],"rating":8,"runtime":155,"meta_lang":LANG,"added_at":NOW-7200e3},
 {"id":"p1","title":"Heat Part 1","file_name":"Heat Part 1.mkv","file_path":"D:\\Movies\\Heat\\Heat Part 1.mkv","media_type":"movie","added_at":1,"poster_path":"file:///C:/x1.jpg"},
 {"id":"p2","title":"Heat Part 2","file_name":"Heat Part 2.mkv","file_path":"D:\\Movies\\Heat\\Heat Part 2.mkv","media_type":"movie","added_at":1,"poster_path":"file:///C:/x2.jpg"},
]
INIT = """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
if (!sessionStorage.getItem('oc_init')) { sessionStorage.setItem('oc_init','1'); %s }
const LIB = %s;
const os = Storage.prototype.setItem;
Storage.prototype.setItem = function(k,v){ if (k==='obsidian_cinema_local_dirs' && v==='[]') return; return os.call(this,k,v); };
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % ((("localStorage.setItem('obsidian_cinema_language','%s');" % LANG) if LANG != 'en' else "localStorage.removeItem('obsidian_cinema_language');") + "localStorage.removeItem('obsidian_cinema_lobby_fx');localStorage.removeItem('obsidian_cinema_card_density');", json.dumps(LIB))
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

async def run_all(only=None):
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.reload(); await page.wait_for_timeout(4500)
    base = page.url.split('#')[0]

    async def lobby():
        await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1200)
        out = {"start": await page.locator('[data-testid="lobby-picker-start"]').inner_text(),
               "coming_title": await page.locator('[data-testid="lobby-picker-coming-soon"]').get_attribute('title'),
               "fx_random_pressed": await page.locator('[data-testid="lobby-picker-fx-random"]').get_attribute('aria-pressed'),
               "fx_picker_visible": await page.locator('[data-testid="lobby-fx-picker"]').count()}
        # Click random explicitly then untick every chip to reveal 'None ticked' hints
        await page.locator('[data-testid="lobby-picker-fx-random"]').click(); await page.wait_for_timeout(500)
        out["fx_picker_after_click"] = await page.locator('[data-testid="lobby-fx-picker"]').count()
        if out["fx_picker_after_click"]:
            chips = page.locator('[data-testid="lobby-fx-picker"] button[aria-pressed="true"]')
            for _ in range(30):
                if not await chips.count(): break
                await chips.first.click(); await page.wait_for_timeout(80)
            out["fx_picker_text"] = await page.locator('[data-testid="lobby-fx-picker"]').inner_text()
        await esc()
        # Reopen: is the stored mode still recognised?
        await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1000)
        out["reopen_fx_picker_visible"] = await page.locator('[data-testid="lobby-fx-picker"]').count()
        await page.locator('[data-testid="lobby-picker-fx-fade"]').click(); await page.wait_for_timeout(300)
        out["stored_after_fade"] = await page.evaluate("localStorage.getItem('obsidian_cinema_lobby_fx')")
        await esc(); await esc()
        await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1000)
        out["reopen_fade_pressed"] = await page.locator('[data-testid="lobby-picker-fx-fade"]').get_attribute('aria-pressed')
        await page.locator('[data-testid="lobby-picker-fx-random"]').click(); await page.wait_for_timeout(200)
        await esc(); await esc()
        return out
    if not only: await step('lobby', lobby)

    async def merge():
        await page.locator('[data-testid="library-tools-btn"]').click(); await page.wait_for_timeout(600)
        btn = page.locator('[data-testid="multipart-suggest-btn"]')
        await btn.wait_for(timeout=8000)
        await btn.click(); await page.wait_for_timeout(900)
        await page.locator('[data-testid="multipart-merge-selected-btn"]').click(); await page.wait_for_timeout(900)
        return await page.locator('[data-sonner-toast]').all_inner_texts()
    await step('merge_toast', merge)

    async def density():
        await page.locator('[data-testid="movie-card-m1"]').click(); await page.wait_for_timeout(1000)
        before = await page.evaluate("localStorage.getItem('obsidian_cinema_card_density')")
        await page.locator('[data-testid="detail-density-toggle"]').click(); await page.wait_for_timeout(500)
        after1 = await page.evaluate("localStorage.getItem('obsidian_cinema_card_density')")
        w1 = await page.evaluate("document.querySelector('[data-testid=movie-detail-card]').getBoundingClientRect().width")
        await page.locator('[data-testid="detail-density-toggle"]').click(); await page.wait_for_timeout(500)
        after2 = await page.evaluate("localStorage.getItem('obsidian_cinema_card_density')")
        w2 = await page.evaluate("document.querySelector('[data-testid=movie-detail-card]').getBoundingClientRect().width")
        await esc(); await esc()
        return {"before": before, "after_click1": after1, "width1": w1, "after_click2": after2, "width2": w2}
    if only: R['errors']=ERRS; return R
    await step('density', density)

    async def director():
        await page.goto(base + '#/?person=Ridley%20Scott&role=director'); await page.wait_for_timeout(2500)
        cards = await page.locator('[data-testid^="movie-card-"]').evaluate_all("els => els.map(e => e.dataset.testid)")
        return {"cards": cards}
    await step('director_filter', director)

    async def settings():
        await page.goto(base + '#/settings'); await page.wait_for_timeout(2500)
        types = await page.evaluate("[...document.querySelectorAll('main input')].map(i => (i.getAttribute('type')||'') + '|' + (i.placeholder||'').slice(0,25))")
        newin = await page.locator('[data-testid="settings-new-in-version"]').inner_text() if await page.locator('[data-testid="settings-new-in-version"]').count() else None
        return {"input_types": types, "new_in": newin}
    await step('settings', settings)

    async def tour():
        await page.locator('[data-testid="settings-replay-tour-btn"]').click(); await page.wait_for_timeout(900)
        v = await page.locator('[data-testid="tour-version"]').inner_text()
        await esc()
        return v
    await step('tour_version', tour)
    R['errors'] = ERRS
    return R
