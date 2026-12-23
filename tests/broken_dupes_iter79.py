# Duplicate finder broken-entry clean-up + folder rename path validation (v1.8.0). exec'd inside browser_automation.
# make_init(scenario, pe): scenario 'dupes' | 'rename'; pe=True defines electronAPI.pathExists backed by localStorage TEST_exists
import json

EXISTS = ["L:\\", "D:\\", "E:\\", "L:\\V\\Venom (2005).mp4", "D:\\Movies\\Alien (1979).mkv", "E:\\Films\\Alien (1979).mkv",
          "L:\\Heat (1995).mkv", "D:\\Movies\\Gone (2007).mkv", "L:\\Films", "Q:\\Cinema", "L:\\V", "Q:\\"]

def mv(i, tmdb, title, fp):
    return {"id": i, "title": title, "tmdb_title": title, "tmdb_id": tmdb, "year": 2000, "overview": "", "poster_path": None,
            "keywords": [], "collection_id": None, "date_checked": True, "aka": [], "metadata_updated_at": "2026-01-01T00:00:00Z",
            "file_path": fp, "file_name": fp.replace('/', '\\').split('\\')[-1], "media_type": "movie", "genres": ["Drama"], "added_at": 1700000000000}

DUPES = [
    mv("a1", 9001, "TEST_Venom", "VV\\Venom (2005).mp4"), mv("a2", 9001, "TEST_Venom", "L:\\V\\Venom (2005).mp4"),
    mv("b1", 9002, "TEST_Alien", "D:\\Movies\\Alien (1979).mkv"), mv("b2", 9002, "TEST_Alien", "E:\\Films\\Alien (1979).mkv"),
    mv("c1", 9003, "TEST_Heat", "X:\\Movies\\Heat (1995).mkv"), mv("c2", 9003, "TEST_Heat", "L:\\Heat (1995).mkv"),
    mv("d1", 9004, "TEST_Gone", "L:\\Missing\\Gone (2007).mkv"), mv("d2", 9004, "TEST_Gone", "D:\\Movies\\Gone (2007).mkv"),
    mv("e1", 9005, "TEST_Solo", "ZZ\\Solo (2018).mkv"), mv("e2", 9005, "TEST_Solo", "YY\\Solo (2018).mkv"),
]
_p1 = mv("p1", 9102, "TEST_KillBill", "P:\\Movies\\Kill Bill\\part1.mkv")
_p1["parts"] = [{"file_path": "P:\\Movies\\Kill Bill\\part1.mkv"}, {"file_path": "P:\\Movies\\Kill Bill\\part2.mkv"}]
RENAME = [mv("k1", 9100, "TEST_VenomK", "K:\\V\\Venom.mp4"), mv("n1", 9101, "TEST_VenomN", "N:\\V\\Venom2.mp4"), _p1]
RENAME_DIRS = ["K:\\", "N:\\V", "P:\\Movies\\"]

def make_init(scenario="dupes", pe=True, lang="en"):
    lib = DUPES if scenario == "dupes" else RENAME
    dirs = ["L:\\", "D:\\Movies", "E:\\Films", "X:\\Movies"] if scenario == "dupes" else RENAME_DIRS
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
  localStorage.removeItem('obsidian_cinema_dismissed_dupes');
  localStorage.setItem('obsidian_cinema_local_movies', %s);
  localStorage.setItem('obsidian_cinema_local_dirs', %s);
  localStorage.setItem('obsidian_cinema_trash', '[]');
  localStorage.setItem('TEST_exists', %s);
}
const PE = %s;
window.__peCalls = [];
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0'};
if (PE) sync.pathExists = async (p) => { window.__peCalls.push(p); return JSON.parse(localStorage.getItem('TEST_exists')||'[]').includes(p); };
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : (String(k).startsWith('library') || k==='pathExists') ? undefined : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=> k in sync});
})();
""" % (lang, json.dumps(json.dumps(lib)), json.dumps(json.dumps(dirs)), json.dumps(json.dumps(EXISTS)), "true" if pe else "false")

async def toasts(page):
    return await page.evaluate("() => Array.from(document.querySelectorAll('[data-sonner-toast]')).map(e => e.textContent).join(' | ')")

async def lib(page):
    return await page.evaluate("() => JSON.parse(localStorage.getItem('obsidian_cinema_local_movies')||'[]')")

async def tmdb_handler(route):
    await route.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0}')
