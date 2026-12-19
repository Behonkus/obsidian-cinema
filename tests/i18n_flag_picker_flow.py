# Flag picker flow: English default, switch to each language via language-picker, check persistence across reload + library overflow (exec'd in browser_automation)
import json
LIB = [
 {"id":"m1","title":"Alien","tmdb_title":"Alien","tmdb_id":348,"year":1979,"overview":"English text","poster_path":"https://image.tmdb.org/t/p/w500/old.jpg","keywords":[],"date_checked":True,"genres":["Horror"],"file_path":"D:/Movies/Alien.mkv","media_type":"movie","rating":8.5,"runtime":117,"meta_lang":"en","metadata_updated_at":1700000000000,"aka":[]},
]
INIT = """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
if (!sessionStorage.getItem('t_init')) { localStorage.removeItem('obsidian_cinema_language'); sessionStorage.setItem('t_init','1'); }
const LIB = %s;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % json.dumps(LIB)
OVF = """() => { const out=[]; const W = document.documentElement.clientWidth;
 if (document.documentElement.scrollWidth > W + 2) out.push('PAGE_HSCROLL ' + document.documentElement.scrollWidth);
 document.querySelectorAll('nav *, header *, button, [data-testid^="library-"] *').forEach(el => { const r = el.getBoundingClientRect(); const cs=getComputedStyle(el);
   if ((cs.overflowX==='hidden'||cs.textOverflow==='ellipsis') && el.scrollWidth > el.clientWidth + 2 && (el.innerText||'').trim() && el.children.length < 2) out.push('CLIP:' + el.innerText.trim().slice(0,40));
   if (r.right > W + 1) out.push('OUT:' + (el.innerText||'').trim().slice(0,40)); });
 return [...new Set(out)].slice(0,12); }"""
ERRS = []
page.on("pageerror", lambda e: ERRS.append(str(e)))

async def state():
    return await page.evaluate("() => ({lang: document.documentElement.lang, stored: localStorage.getItem('obsidian_cinema_language'), nav: [...document.querySelectorAll('nav a, aside a')].map(a=>a.innerText.trim()).filter(Boolean).slice(0,6), body: document.body.innerText.length})")

async def run_flow(width=1920):
    await page.set_viewport_size({"width": width, "height": 1080})
    await page.add_init_script(INIT)
    await page.reload(); await page.wait_for_timeout(3500)
    out = {"initial": await state()}
    for code in ['de', 'es', 'fr', 'uk', 'en']:
        try:
            await page.locator('[data-testid="language-picker-btn"]').first.click(); await page.wait_for_timeout(400)
            async with page.expect_navigation(timeout=10000):
                await page.locator(f'[data-testid="language-option-{code}"]').click()
            await page.wait_for_timeout(3000)
            s1 = await state()
            await page.reload(); await page.wait_for_timeout(3000)
            s2 = await state()
            out[code] = {"after_pick": s1, "after_reload": s2, "ovf": await page.evaluate(OVF)}
            await page.screenshot(path=f".screenshots/flag_{code}_{width}.jpg", quality=40, full_page=False)
        except Exception as e:
            out[code] = {"error": str(e)[:200]}
    out["errors"] = ERRS
    return out
