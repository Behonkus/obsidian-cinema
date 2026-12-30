# v1.8.0 iter87: Tools menu pages (#/tools/<id>) harness with simulated Electron. exec'd inside browser_automation.
# open87(browser, BASE, lang='en', w=1920, h=1080, route='#/') -> (ctx, page)
# Library: m1..m5 (D:/Movies, exist), m6 = duplicate of m1 (same tmdb_id), m7 file missing (D:/Movies/MISSING_*.mkv)
import json, time

def mk87(i, **kw):
    d = {"id": "m%d" % i, "title": "TEST_Movie%d" % i, "tmdb_title": "TEST_Movie%d" % i, "tmdb_id": 1000 + i, "year": 1990 + i,
         "overview": "x", "poster_path": None, "keywords": [], "collection_id": None, "date_checked": True,
         "genres": ["Drama"], "file_path": "D:/Movies/TEST_Movie%d.mkv" % i, "file_name": "TEST_Movie%d.mkv" % i,
         "media_type": "movie", "rating": 7.5, "runtime": 100, "cast": [{"name": "Actor %d" % i, "character": "R"}],
         "added_at": 1767000000000, "meta_lang": "x"}
    d.update(kw)
    return d

def lib87():
    lib = [mk87(i) for i in range(1, 6)]
    lib.append(mk87(6, title="TEST_Movie1", tmdb_title="TEST_Movie1", tmdb_id=1001, year=1991, file_path="D:/Movies/Copy/TEST_Movie1.mkv", file_name="TEST_Movie1 copy.mkv"))
    lib.append(mk87(7, file_path="D:/Movies/MISSING_TEST_Movie7.mkv", file_name="MISSING_TEST_Movie7.mkv"))
    return lib

def init87(lang):
    lib = lib87()
    now = int(time.time() * 1000)
    backups = [{"name": "backup-daily-1.json", "time": now - 3600 * 1000, "movieCount": 7, "collectionCount": 0, "kind": "daily"},
               {"name": "backup-manual-2.json", "time": now - 86400 * 1000, "movieCount": 5, "collectionCount": 1, "kind": "manual"}]
    return """
localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
localStorage.setItem('obsidian_cinema_milestone','100000');
localStorage.setItem('obsidian_cinema_language_tip_seen','1');
localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
if (!sessionStorage.getItem('TEST_init')) { sessionStorage.setItem('TEST_init','1'); localStorage.removeItem('oc_missing_files_dismissed'); localStorage.setItem('obsidian_cinema_language','%s'); localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(%s)); }
const LIB = %s; window.__BK = %s; window.__calls = [];
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0',
  libraryReadSync:()=>localStorage.getItem('obsidian_cinema_local_movies') || JSON.stringify(LIB), libraryWriteSync:()=>true, libraryWrite:async()=>true,
  pathExists: async(p)=>!String(p).includes('MISSING'),
  openFolderDialog: async()=>{ window.__calls.push('openFolderDialog'); return {canceled:false, filePaths:['E:/NewDrive']}; },
  scanForVideos: async(d)=>{ window.__calls.push('scanForVideos:'+d); return [{file_path:'E:/NewDrive/MISSING_TEST_Movie7.mkv', file_name:'MISSING_TEST_Movie7.mkv', title:'TEST_Movie7', year:1997},{file_path:'E:/NewDrive/TEST_NewFile.mkv', file_name:'TEST_NewFile.mkv', title:'TEST_NewFile', year:2001}]; },
  backupSave: async(o)=>{ window.__calls.push('backupSave:'+o.kind); return {ok:true}; },
  backupList: async()=>window.__BK,
  backupLoad: async(n)=>{ window.__calls.push('backupLoad:'+n); return {ok:true, data: JSON.stringify({data:{movies: JSON.stringify(LIB)}})}; },
};
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=>true});
""" % (lang, json.dumps(lib), json.dumps(lib), json.dumps(backups))

async def open87(browser, BASE, lang="en", w=1920, h=1080, route="#/"):
    ctx = await browser.new_context(viewport={"width": w, "height": h})
    await ctx.add_init_script(init87(lang))
    async def tm(r):
        await r.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0,"genres":[]}')
    await ctx.route("**/api.themoviedb.org/**", tm)
    p = await ctx.new_page()
    p.on("pageerror", lambda e: print("PAGEERROR", lang, str(e)[:200]))
    await p.goto(BASE + "/settings" + route); await p.wait_for_timeout(3500)
    return ctx, p

async def menu87(p):
    await p.click('[data-testid=library-tools-btn]'); await p.wait_for_timeout(400)
    return await p.evaluate("""() => { const m=document.querySelector('[data-testid=library-tools-menu]'); if(!m) return null;
      return Array.from(m.children).map(c => (c.getAttribute('data-testid')||c.getAttribute('role')||c.tagName) + '|' + (c.innerText||'').split('\\n')[0]); }""")
