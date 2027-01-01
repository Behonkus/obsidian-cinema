import json as _j
APPV = _j.load(open('/app/frontend/package.json'))['version']
# v1.8.0 iter88: Missing-files count in Tools menu + multi-folder Re-link. exec'd inside browser_automation.
# open88(browser, BASE, lang='en', w=1920, h=1080, route='#/', dirs='["D:/Movies","L:/Films"]') -> (ctx, page)
# Library: m1..m5 exist (D:/Movies), m6 broken path (relative), m7 + m8 missing (path contains MISSING), m9 on offline drive Z:
# window.__FD = folder-dialog result paths; window.__SCAN = {path: [files]}; window.__calls logs calls with args
import json, time

def mk88(i, **kw):
    d = {"id": "m%d" % i, "title": "TEST_Movie%d" % i, "tmdb_title": "TEST_Movie%d" % i, "tmdb_id": 1000 + i, "year": 1990 + i,
         "overview": "x", "poster_path": "/p%d.jpg" % i, "keywords": [], "collection_id": None, "date_checked": True,
         "genres": ["Drama"], "file_path": "D:/Movies/TEST_Movie%d.mkv" % i, "file_name": "TEST_Movie%d.mkv" % i,
         "media_type": "movie", "rating": 7.5, "runtime": 100, "cast": [{"name": "Actor %d" % i, "character": "R"}],
         "added_at": 1767000000000, "meta_lang": "x"}
    d.update(kw)
    return d

def lib88():
    lib = [mk88(i) for i in range(1, 6)]
    lib.append(mk88(6, file_path="Movies/TEST_Movie6.mkv", file_name="TEST_Movie6.mkv"))
    lib.append(mk88(7, file_path="D:/Movies/MISSING_TEST_Movie7.mkv", file_name="MISSING_TEST_Movie7.mkv"))
    lib.append(mk88(8, file_path="D:/Old/MISSING_Eight.mkv", file_name="MISSING_Eight.mkv"))
    lib.append(mk88(9, file_path="Z:/Offline/TEST_Movie9.mkv", file_name="TEST_Movie9.mkv"))
    return lib

def init88(lang, dirs):
    lib = lib88()
    return """
localStorage.setItem('obsidian_cinema_eula_accepted','""" + APPV + """');
localStorage.setItem('obsidian_cinema_last_seen_version','""" + APPV + """');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_language_tip_seen','1');
if (!sessionStorage.getItem('TEST_init')) { sessionStorage.setItem('TEST_init','1'); localStorage.setItem('obsidian_cinema_local_dirs', %s); localStorage.removeItem('oc_missing_files_dismissed'); localStorage.setItem('obsidian_cinema_language','%s'); localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(%s)); }
const LIB = %s; window.__calls = []; window.__FD = ['E:/NewDrive']; window.__SCAN = {}; window.__DELAY = 0;
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0',
  libraryReadSync:()=>localStorage.getItem('obsidian_cinema_local_movies') || JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true,
  pathExists: async(p)=>{ const s=String(p); if (s.startsWith('Z:')) return false; return !s.includes('MISSING'); },
  openFolderDialog: async(o)=>{ window.__calls.push(['openFolderDialog', JSON.stringify(o)]); return window.__FD===null ? {canceled:true, filePaths:[]} : {canceled:false, filePaths:window.__FD}; },
  scanForVideos: async(d, r)=>{ window.__calls.push(['scanForVideos', d, r]); if (window.__DELAY) await new Promise(x=>setTimeout(x, window.__DELAY)); return window.__SCAN[d] || []; },
  backupList: async()=>[],
};
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=>true});
""" % (json.dumps(dirs), lang, json.dumps(lib), json.dumps(lib))

async def open88(browser, BASE, lang="en", w=1920, h=1080, route="#/", dirs=None):
    if dirs is None: dirs = ["D:/Movies", "L:/Films", "L:/Shows"]
    ctx = await browser.new_context(viewport={"width": w, "height": h})
    await ctx.add_init_script(init88(lang, json.dumps(dirs)))
    async def tm(r):
        await r.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0,"genres":[]}')
    await ctx.route("**/api.themoviedb.org/**", tm)
    p = await ctx.new_page()
    p.on("pageerror", lambda e: print("PAGEERROR", lang, str(e)[:200]))
    await p.goto(BASE + "/settings" + route); await p.wait_for_timeout(3500)
    return ctx, p

async def missing_item(p):
    await p.click('[data-testid=library-tools-btn]'); await p.wait_for_timeout(400)
    r = await p.evaluate("""() => { const b=document.querySelector('[data-testid=tools-missing-files-btn]'); const bd=document.querySelector('[data-testid=library-tools-badge]');
      return {item: b ? b.innerText.replace(/\\n/g,' | ') : null, badge: bd ? bd.innerText : null}; }""")
    return r

def libjs():
    return "() => JSON.parse(localStorage.getItem('obsidian_cinema_local_movies')||'[]').map(m=>[m.id,m.title,m.file_path,m.poster_path])"
