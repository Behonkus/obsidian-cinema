# v1.8.0 iter82 harness: Missing Files notice on Library page. exec'd inside browser_automation.
# make_init(lib, lang, offline_root) -> init script. pathExists: false if path contains 'Gone' or starts with offline_root (localStorage TEST_offline)
import json

def mv(i, title, fp):
    return {"id": i, "title": title, "tmdb_title": title, "tmdb_id": None, "year": 2000, "overview": "", "poster_path": None,
            "keywords": [], "collection_id": None, "date_checked": True, "aka": [], "metadata_updated_at": "2026-01-01T00:00:00Z",
            "file_path": fp, "file_name": fp.split('\\')[-1], "media_type": "movie", "genres": ["Drama"], "added_at": 1700000000000}

BASE4 = [mv("n1", "TEST_A", "L:\\V\\A.mp4"), mv("n2", "TEST_Gone1", "L:\\V\\Gone1.mp4"),
         mv("n3", "TEST_Gone2", "L:\\V\\Gone2.mp4"), mv("n4", "TEST_Venom", "VV\\Venom.mp4")]

def make_init(lib, lang="en", offline="Z:"):
    return """
(function(){
if (!sessionStorage.getItem('TEST_init')) {
  sessionStorage.setItem('TEST_init','1');
  localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
  localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
  localStorage.setItem('obsidian_cinema_milestone','100000');
  localStorage.setItem('obsidian_cinema_language','%s');
  localStorage.setItem('obsidian_cinema_language_tip_seen','1');
  localStorage.setItem('obsidian_cinema_local_movies', %s);
  localStorage.setItem('obsidian_cinema_local_dirs', '["L:\\\\V"]');
  localStorage.setItem('obsidian_cinema_trash', '[]');
  localStorage.setItem('TEST_offline', %s);
}
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0',
  pathExists: async (p) => { window.__pe = (window.__pe||0)+1; const off = localStorage.getItem('TEST_offline'); if (off && String(p).startsWith(off)) return false; return !/Gone/.test(p); }};
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : String(k).startsWith('library') ? undefined : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=> k in sync});
})();
""" % (lang, json.dumps(json.dumps(lib)), json.dumps(offline))

async def notice(page):
    el = page.locator('[data-testid=missing-files-notice]')
    return (await el.inner_text()) if await el.count() else None

async def new_page(browser, lib, lang="en", offline="Z:"):
    ctx = await browser.new_context(viewport={"width": 1920, "height": 1080})
    await ctx.add_init_script(make_init(lib, lang, offline))
    async def h(route):
        await route.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0}')
    await ctx.route("**/api.themoviedb.org/**", h)
    p = await ctx.new_page()
    return ctx, p
