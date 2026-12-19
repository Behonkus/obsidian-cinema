# i18n phase 2: collect visible text per screen for one language (exec'd inside browser_automation with LANG set)
import json, re
LIB = [
 {"id":"m1","title":"Alien","tmdb_title":"Alien","tmdb_id":348,"year":1979,"release_date":"1979-05-25","overview":"English text","poster_path":"https://image.tmdb.org/t/p/w500/old.jpg","keywords":[],"collection_id":None,"date_checked":True,"genres":["Horror"],"file_path":"D:/Movies/Alien.mkv","media_type":"movie","cast":[{"name":"Sigourney Weaver","character":"Ripley"}],"rating":8.5,"runtime":117,"meta_lang":LANG},
 {"id":"m3","title":"Unknown Home Video","year":2001,"file_path":"D:/Movies/Unknown.mkv","media_type":"movie","poster_path":"file:///C:/x.jpg"},
]
INIT = """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
%s
const LIB = %s;
const os = Storage.prototype.setItem;
Storage.prototype.setItem = function(k,v){ if (k==='obsidian_cinema_local_dirs' && v==='[]') return; return os.call(this,k,v); };
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % (("localStorage.setItem('obsidian_cinema_language','%s');" % LANG) if LANG != 'en' else "localStorage.removeItem('obsidian_cinema_language');", json.dumps(LIB))
OVF = """(sel) => { const root = document.querySelector(sel); if(!root) return 'NOROOT'; const rr = root.getBoundingClientRect(); const out=[];
 root.querySelectorAll('*').forEach(el => { const cs = getComputedStyle(el); const txt=(el.innerText||'').trim(); if(!txt || el.children.length>3 || el.classList.contains('sr-only')) return;
  if ((cs.overflowX==='hidden'||cs.overflowX==='clip'||cs.textOverflow==='ellipsis') && el.scrollWidth > el.clientWidth+2) out.push('CLIP:'+txt.slice(0,50));
  const r = el.getBoundingClientRect(); if (r.width>0 && (r.right > rr.right+1 || r.left < rr.left-1)) out.push('OUT:'+txt.slice(0,50)); });
 return [...new Set(out)].slice(0,15); }"""
SEGS = """(sel) => { const root=document.querySelector(sel); if(!root) return []; return [...new Set(root.innerText.split('\\n').map(s=>s.trim()).filter(Boolean))]; }"""
RESULT = {}
ERRS = []
page.on("pageerror", lambda e: ERRS.append(str(e)))

async def esc():
    await page.keyboard.press("Escape"); await page.wait_for_timeout(450)

async def grab(name, sel):
    RESULT[name] = {"segs": await page.evaluate(SEGS, sel), "ovf": await page.evaluate(OVF, sel)}

async def run_all():
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.reload(); await page.wait_for_timeout(4000)
    steps = {
        'detail': ('[data-testid="movie-card-m1"]', None, '[data-testid="movie-detail-card"]'),
        'genres': ('[data-testid="library-tools-btn"]', '[data-testid="genre-manager-btn"]', '[role="dialog"]'),
        'vault': ('[data-testid="library-tools-btn"]', '[data-testid="franchise-vault-btn"]', '[role="dialog"]'),
        'folders': ('[data-testid="manage-dirs-btn"]', None, '[role="alertdialog"]'),
        'lobby': ('a[href*="lobby=1"]', None, '[data-testid="lobby-picker"]'),
    }
    for name, (a, b, sel) in steps.items():
        try:
            await page.locator(a).first.click(timeout=8000); await page.wait_for_timeout(500)
            if b: await page.locator(b).click(timeout=8000)
            await page.wait_for_timeout(1200)
            await grab(name, sel)
            await page.screenshot(path=f".screenshots/{LANG}_{name}.jpg", quality=40, full_page=False)
            await esc(); await esc()
        except Exception as e:
            RESULT[name] = {"error": str(e)[:200]}; await esc(); await esc()
    try:
        await page.locator('[data-testid="movie-card-m3"]').click(); await page.wait_for_timeout(900)
        await page.locator('[data-testid="mark-custom-entry-btn"]').click(); await page.wait_for_timeout(700)
        RESULT['toast_custom'] = await page.locator('[data-sonner-toast]').all_inner_texts()
        await esc(); await esc()
        await page.locator('[data-testid="fav-star-m1"]').click(force=True); await page.wait_for_timeout(700)
        RESULT['toast_after_fav'] = await page.locator('[data-sonner-toast]').all_inner_texts()
    except Exception as e:
        RESULT['toast_custom'] = "error " + str(e)[:150]
    base = page.url.split('#')[0]
    for name, route, sel in [('settings', '#/settings', 'main'), ('stats', '#/stats', '[data-testid="stats-page"]')]:
        try:
            await page.goto(base + route); await page.wait_for_timeout(2500)
            await grab(name, sel)
            await page.screenshot(path=f".screenshots/{LANG}_{name}.jpg", quality=40, full_page=False)
        except Exception as e:
            RESULT[name] = {"error": str(e)[:200]}
    try:
        await page.goto(base + '#/settings'); await page.wait_for_timeout(2000)
        await page.locator('[data-testid="settings-replay-tour-btn"]').click(); await page.wait_for_timeout(900)
        segs = []
        for i in range(14):
            segs += await page.evaluate(SEGS, '[data-testid="whats-new-tour"]')
            ov = await page.evaluate(OVF, '[data-testid="whats-new-tour"]')
            if ov: segs.append("OVF%d:%s" % (i, ov))
            nx = page.locator('[data-testid="tour-next-btn"]')
            if not await nx.count() or not await nx.is_visible(): break
            await nx.click(); await page.wait_for_timeout(450)
        RESULT['tour'] = {"segs": list(dict.fromkeys(segs))}
        await esc()
    except Exception as e:
        RESULT['tour'] = {"error": str(e)[:200]}
    RESULT['errors'] = ERRS
    return RESULT
