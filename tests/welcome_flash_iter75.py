# WelcomeGuide flash regression (v1.8.0): exec'd inside browser_automation. Seeds N-movie mock library (electron libraryReadSync or plain localStorage) + MutationObserver recording welcome appearances
def make_init(n, mode="electron", empty=False):
    # mode: 'electron' -> library via electronAPI.libraryReadSync (TEST_libstore); 'ls' -> plain localStorage key (electronAPI without libraryReadSync)
    return """
(function(){
const N = %d, MODE = '%s', EMPTY = %s;
if (!sessionStorage.getItem('TEST_init')) {
  sessionStorage.setItem('TEST_init','1');
  localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
  localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
  localStorage.setItem('obsidian_cinema_milestone','100000');
  localStorage.setItem('obsidian_cinema_tmdb_key','fake');
  localStorage.setItem('obsidian_cinema_language','en');
  localStorage.setItem('obsidian_cinema_language_tip_seen','1');
  localStorage.setItem('TEST_welcome_hits','0');
  localStorage.removeItem('TEST_libstore');
  localStorage.removeItem('obsidian_cinema_local_movies');
  if (!EMPTY) {
    const lib = [];
    for (let i = 0; i < N; i++) lib.push({id:'n'+i, title:'TEST Movie '+i, tmdb_title:'TEST Movie '+i, tmdb_id:100000+i, year:1980+(i%%40),
      overview:'ov '+i, poster_path:null, keywords:[], collection_id:null, date_checked:true, aka:[], metadata_updated_at:'2026-01-01T00:00:00Z',
      file_path:'D:/Movies/m'+i+'.mkv', file_name:'m'+i+'.mkv', media_type:'movie', genres:['Drama'], added_at:Date.now()-i*1000});
    const s = JSON.stringify(lib);
    if (MODE === 'electron') localStorage.setItem('TEST_libstore', s); else localStorage.setItem('obsidian_cinema_local_movies', s);
    localStorage.setItem('obsidian_cinema_local_dirs', JSON.stringify(['D:/Movies','E:/TV Shows']));
    localStorage.setItem('obsidian_cinema_trash', JSON.stringify([{id:'t1', title:'TEST Trashed', file_path:'D:/Movies/t1.mkv', file_name:'t1.mkv', deleted_at: Date.now()-1000, genres:[]}]));
  } else {
    localStorage.removeItem('obsidian_cinema_local_dirs');
  }
}
const rd = () => localStorage.getItem('TEST_libstore');
const wr = (v) => { localStorage.setItem('TEST_libstore', String(v)); return true; };
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0'};
if (MODE === 'electron') Object.assign(sync, {libraryReadSync:rd, libraryWriteSync:wr, libraryWrite:async(v)=>wr(v)});
window.electronAPI = new Proxy({}, {get:(t,k)=> (k in sync) ? sync[k] : String(k).startsWith('library') ? undefined : ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);}), has:(t,k)=> k in sync});
window.__welcomeHits = 0;
const check = () => {
  if (document.querySelector('[data-testid="welcome-guide"],[data-testid="welcome-add-folder-btn"]') ||
      (document.body && Array.from(document.querySelectorAll('h2')).some(h => (h.textContent||'').includes('Add your first folder in three steps')))) {
    window.__welcomeHits++;
    localStorage.setItem('TEST_welcome_hits', String(+(localStorage.getItem('TEST_welcome_hits')||0) + 1));
    localStorage.setItem('TEST_welcome_last', location.href + ' @' + Math.round(performance.now()));
  }
};
new MutationObserver(check).observe(document, {childList:true, subtree:true});
})();
""" % (n, mode, "true" if empty else "false")

async def tmdb_handler(route):
    await route.fulfill(status=200, content_type="application/json", body='{"results":[],"page":1,"total_results":0}')
