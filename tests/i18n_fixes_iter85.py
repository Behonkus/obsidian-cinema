# v1.8.0 iter85: retest of iter84 i18n fixes with simulated Electron. exec'd inside browser_automation.
# open85(browser, BASE, lang, n, w, h, lib_fail) -> (ctx, page). Movie m1 runtime 125, m2 is TV with 5 episodes, every movie has a unique actor.
import json, re, time
DICTS = json.load(open('/tmp/dicts.json'))
GEN = ["Action", "Science Fiction", "Drama", "Comedy", "Horror"]

def mk85(i):
    tv = (i == 2)
    return {"id": "m%d" % i, "title": "TEST_Movie%d" % i, "tmdb_title": "TEST_Movie%d" % i, "tmdb_id": 1000 + i, "year": 1990 + i,
            "release_date": "2026-12-29", "overview": "x", "poster_path": None, "keywords": [], "collection_id": None, "date_checked": True,
            "genres": [GEN[(i - 1) % 5]], "file_path": "D:/Movies/TEST_Movie%d.mkv" % i, "file_name": "TEST_Movie%d.mkv" % i,
            "media_type": "tv" if tv else "movie", "episode_count": 5 if tv else None,
            "rating": 7.5, "runtime": 125 if i == 1 else 45, "cast": [{"name": "Actor %d" % i, "character": "Role"}], "added_at": 1767000000000, "meta_lang": "x"}

def init85(lang, n, lib_fail=False):
    lib = [mk85(i) for i in range(1, n + 1)]
    backup = time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime(time.time() - 5 * 60))
    return """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_language_tip_seen','1');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
localStorage.setItem('obsidian_cinema_backup_meta', JSON.stringify({date:'%s'}));
if (!sessionStorage.getItem('TEST_init')) { sessionStorage.setItem('TEST_init','1'); localStorage.setItem('obsidian_cinema_language','%s'); localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(%s)); }
const LIB = %s; const FAIL = %s;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:()=>JSON.stringify(LIB), libraryWriteSync:()=>!FAIL, libraryWrite:async()=>!FAIL, pathExists: async()=>true};
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=>true});
""" % (backup, lang, json.dumps(lib), json.dumps(lib), 'true' if lib_fail else 'false')

async def open85(browser, BASE, lang, n=5, w=1920, h=1080, lib_fail=False, route="#/"):
    ctx = await browser.new_context(viewport={"width": w, "height": h})
    await ctx.add_init_script(init85(lang, n, lib_fail))
    async def tm(r):
        await r.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0,"genres":[]}')
    await ctx.route("**/api.themoviedb.org/**", tm)
    p = await ctx.new_page()
    p.on("pageerror", lambda e: print("PAGEERROR", lang, str(e)[:200]))
    await p.goto(BASE + "/settings" + route); await p.wait_for_timeout(3500)
    return ctx, p

async def txt(p, sel, timeout=4000):
    try:
        loc = p.locator(sel).first
        await loc.wait_for(state="attached", timeout=timeout)
        return (await loc.inner_text()).strip()
    except Exception as e:
        return "ERR:" + str(e)[:80]
