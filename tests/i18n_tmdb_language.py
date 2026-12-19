# TMDB language check: exec'd inside browser_automation with LANG set ('de' or 'en'); routes api.themoviedb.org and records requests
import json
BG_DONE = {"metadata_updated_at": 1700000000000, "aka": []}
LIB = [
 {"id":"m1","title":"Alien","tmdb_title":"Alien","tmdb_id":348,"year":1979,"overview":"English text","poster_path":"https://image.tmdb.org/t/p/w500/old.jpg","keywords":[],"collection_id":None,"date_checked":True,"file_path":"D:/Movies/Alien.mkv","media_type":"movie","genres":["Horror"], **(BG_DONE if globals().get("SKIP_BG", True) else {})},
 {"id":"m2","title":"My Alien Cut","tmdb_title":"Alien","tmdb_id":1001,"year":1979,"overview":"English text 2","poster_path":"https://image.tmdb.org/t/p/w500/old2.jpg","keywords":[],"collection_id":None,"date_checked":True,"file_path":"D:/Movies/MyCut.mkv","media_type":"movie","genres":["Horror"], **(BG_DONE if globals().get("SKIP_BG", True) else {})},
 {"id":"m3","title":"Own Poster","tmdb_title":"Own Poster","tmdb_id":1002,"year":1980,"overview":"English text 3","poster_path":"file:///C:/x.jpg","keywords":[],"collection_id":None,"date_checked":True,"file_path":"D:/Movies/Own.mkv","media_type":"movie","genres":["Horror"], **(BG_DONE if globals().get("SKIP_BG", True) else {})},
 {"id":"m4","title":"Heat","year":1995,"file_path":"D:/Movies/Heat (1995).mkv","file_name":"Heat (1995).mkv","media_type":"movie"},
]
INIT = """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
localStorage.setItem('obsidian_cinema_tmdb_key','fake');
%s
const LIB = %s;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % (("localStorage.setItem('obsidian_cinema_language','%s');" % LANG) if LANG != 'en' else "localStorage.removeItem('obsidian_cinema_language');", json.dumps(LIB))
REQS = []
DETAILS = {
  '348': {"id":348,"title":"Alien – Das unheimliche Wesen","overview":"Deutscher Text","tagline":"Im Weltraum…","poster_path":"/de.jpg","keywords":{"keywords":[]},"belongs_to_collection":None,"release_date":"1979-05-25"},
  '1001': {"id":1001,"title":"Alien – Das unheimliche Wesen","overview":"Deutscher Text 2","tagline":"","poster_path":"/de2.jpg","keywords":{"keywords":[]},"belongs_to_collection":None,"release_date":"1979-05-25"},
  '1002': {"id":1002,"title":"Eigenes Poster","overview":"Deutscher Text 3","tagline":"","poster_path":"/de3.jpg","keywords":{"keywords":[]},"belongs_to_collection":None,"release_date":"1980-01-01"},
}
async def handler(route):
    url = route.request.url
    REQS.append(url.split('api_key=')[0] + url.split('api_key=fake')[-1])
    path = url.split('api.themoviedb.org')[1].split('?')[0]
    parts = path.strip('/').split('/')
    if len(parts) == 3 and parts[1] == 'movie' and parts[2] in DETAILS:
        await route.fulfill(status=200, content_type='application/json', body=json.dumps(DETAILS[parts[2]]))
    elif 'search' in path:
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({"results": [], "total_results": 0}))
    else:
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({}))

async def run_tmdb(wait_ms=24000):
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.route("https://api.themoviedb.org/**", handler)
    await page.add_init_script(INIT)
    await page.reload(); await page.wait_for_timeout(wait_ms)
    out = {"reqs": REQS[:]}
    out["cards"] = {}
    for mid in ['m1', 'm2', 'm3']:
        c = page.locator(f'[data-testid="movie-card-{mid}"]')
        out["cards"][mid] = {"text": (await c.inner_text()).replace("\n", " | ") if await c.count() else None,
                             "img": await c.locator('img').first.get_attribute('src') if await c.locator('img').count() else None}
    stored = await page.evaluate("() => JSON.parse(localStorage.getItem('obsidian_cinema_local_movies')||'[]').map(m => ({id:m.id,title:m.title,tmdb_title:m.tmdb_title,overview:m.overview,tagline:m.tagline,poster_path:m.poster_path,meta_lang:m.meta_lang}))")
    out["stored"] = stored
    try:
        await page.locator('[data-testid="movie-card-m1"]').click(); await page.wait_for_timeout(1200)
        out["detail_m1"] = (await page.locator('[data-testid="movie-detail-card"]').inner_text()).replace("\n", " | ")[:300]
        await page.screenshot(path=f".screenshots/tmdb_{LANG}_detail.jpg", quality=40, full_page=False)
    except Exception as e:
        out["detail_m1"] = "error " + str(e)[:150]
    return out
