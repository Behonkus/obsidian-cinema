# v1.8.0 iter80 harness: Missing files check, folder move Browse/preview, poster styles. exec'd inside browser_automation.
# make_init(scenario, pe, lang, ofd): scenario 'missing' | 'rename' | 'poster'; pe defines electronAPI.pathExists (localStorage TEST_exists); ofd defines openFolderDialog
import json

def mv(i, tmdb, title, fp, **kw):
    d = {"id": i, "title": title, "tmdb_title": title, "tmdb_id": tmdb, "year": 2000, "overview": "", "poster_path": None,
         "keywords": [], "collection_id": None, "date_checked": True, "aka": [], "metadata_updated_at": "2026-01-01T00:00:00Z",
         "file_path": fp, "file_name": (fp or '').replace('/', '\\').split('\\')[-1], "media_type": "movie", "genres": ["Drama"], "added_at": 1700000000000}
    d.update(kw)
    return d

_mp_bad = mv("m5", 9205, "TEST_KillBill", "D:\\Movies\\KB1.mkv", parts=[{"file_path": "D:\\Movies\\KB1.mkv"}, {"file_path": "D:\\Movies\\KB2.mkv"}])
_mp_ok = mv("m6", 9206, "TEST_Dune", "D:\\Movies\\Dune1.mkv", parts=[{"file_path": "D:\\Movies\\Dune1.mkv"}, {"file_path": "D:\\Movies\\Dune2.mkv"}])
MISSING = [
    mv("m1", 9201, "TEST_Broken", "VV\\Broken (2005).mp4"),
    mv("m2", 9202, "TEST_Ok", "L:\\V\\Venom (2005).mp4"),
    mv("m3", 9203, "TEST_Gone", "L:\\Missing\\Gone (2007).mkv"),
    mv("m4", 9204, "TEST_Offline", "X:\\Movies\\Heat (1995).mkv"),
    _mp_bad, _mp_ok,
    mv("m7", None, "TEST_Custom", None, custom_entry=True),
    mv("m8", 9208, "TEST_Offline2", "Z:\\Films\\Solo.mkv"),
    mv("m9", 9209, "TEST_Broken2", "relative\\Thing.mkv"),
]
EXISTS = ["L:\\", "D:\\", "L:\\V\\Venom (2005).mp4", "D:\\Movies\\KB1.mkv", "D:\\Movies\\Dune1.mkv", "D:\\Movies\\Dune2.mkv",
          "L:\\V", "L:\\V\\a1.mkv", "L:\\V\\a2.mkv", "L:\\V\\a3.mkv", "L:\\V\\a4.mkv", "L:\\V\\a5.mkv", "M:\\V\\a1.mkv", "M:\\V\\a2.mkv", "M:\\"]
RENAME = [mv("k%d" % n, 9300 + n, "TEST_K%d" % n, "K:\\V\\a%d.mkv" % n) for n in range(1, 7)]
RENAME_DIRS = ["K:\\V"]

POSTER = [mv("p1", 9401, "Up", "L:\\V\\Up (2009).mkv", year=2009),
          mv("p2", 9402, "The Lord of the Rings: The Return of the King", "L:\\V\\LOTR (2003).mkv", year=2003),
          mv("p3", None, "TEST_Home Video", "L:\\V\\home_video.mkv", year=None, tmdb_title=None)]

def make_init(scenario="missing", pe=True, lang="en", ofd=None):
    lib = {"missing": MISSING, "rename": RENAME, "poster": POSTER}[scenario]
    dirs = {"missing": ["L:\\", "D:\\Movies", "X:\\Movies", "Z:\\Films"], "rename": RENAME_DIRS, "poster": ["L:\\V"]}[scenario]
    return """
(function(){
if (!sessionStorage.getItem('TEST_init')) {
  sessionStorage.setItem('TEST_init','1');
  localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
  localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
  localStorage.setItem('obsidian_cinema_milestone','100000');
  localStorage.setItem('obsidian_cinema_tmdb_key','fake');
  localStorage.setItem('obsidian_cinema_language','%s');
  localStorage.setItem('obsidian_cinema_language_tip_seen','1');
  localStorage.setItem('obsidian_cinema_local_movies', %s);
  localStorage.setItem('obsidian_cinema_local_dirs', %s);
  localStorage.setItem('obsidian_cinema_trash', '[]');
  localStorage.setItem('TEST_exists', %s);
}
const PE = %s; const OFD = %s;
window.__peCalls = [];
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0'};
if (PE) sync.pathExists = async (p) => { window.__peCalls.push(p); return JSON.parse(localStorage.getItem('TEST_exists')||'[]').includes(p); };
if (OFD) sync.openFolderDialog = async (o) => { window.__ofd = o; return {canceled:false, filePaths:[OFD]}; };
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : (String(k).startsWith('library') || k==='pathExists' || k==='openFolderDialog') ? undefined : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=> k in sync});
})();
""" % (lang, json.dumps(json.dumps(lib)), json.dumps(json.dumps(dirs)), json.dumps(json.dumps(EXISTS)), "true" if pe else "false", json.dumps(ofd) if ofd else "null")

async def toasts(page):
    return await page.evaluate("() => Array.from(document.querySelectorAll('[data-sonner-toast]')).map(e => e.textContent).join(' | ')")

async def lib(page):
    return await page.evaluate("() => JSON.parse(localStorage.getItem('obsidian_cinema_local_movies')||'[]')")

async def tmdb_handler(route):
    await route.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0}')
