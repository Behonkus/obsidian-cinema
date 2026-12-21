# Iteration 77: rolling backups (Settings > Library Management), daily backup, sidebar Last backup, startup splash. exec'd inside browser_automation after welcome_flash_iter75.py (+ trash_collections_iter76.py)
# BACKUP_INIT wraps the harness electronAPI proxy and adds backupSave/backupList/backupLoad persisted in localStorage TEST_bk; every save call is logged to TEST_bk_calls
BACKUP_INIT = """
(function(){
const now = Date.now();
if (!sessionStorage.getItem('TEST_init_bk')) {
  sessionStorage.setItem('TEST_init_bk','1');
  localStorage.removeItem('obsidian_cinema_last_daily_backup');
  localStorage.setItem('TEST_bk_calls','[]');
  const mk = (movies, cols, favs) => JSON.stringify({date:new Date().toISOString(), movieCount:movies.length, collectionCount:cols.length, data:{
    movies: JSON.stringify(movies), dirs: JSON.stringify(['X:/Restored']), collections: JSON.stringify(cols),
    trash: JSON.stringify([]), favorites: JSON.stringify(favs), tmdb:'fake', theme:'', gridSize:'', sortBy:'', activity:'{}'}});
  const mv = (i) => ({id:'r'+i, title:'TEST Restored '+i, tmdb_title:'TEST Restored '+i, tmdb_id:900000+i, year:2001, overview:'', poster_path:null, keywords:[], collection_id:null,
    date_checked:true, aka:[], metadata_updated_at:'2026-01-01T00:00:00Z', file_path:'X:/Restored/r'+i+'.mkv', file_name:'r'+i+'.mkv', media_type:'movie', genres:['Comedy'], added_at:now});
  const three = [mv(0), mv(1), mv(2)];
  const seeds = [
    {name:'backup-'+(now-5*86400000)+'-3-1-legacy.json', time: now-5*86400000, movieCount:3, collectionCount:1, kind:'legacy', data: mk(three, [{id:'rc1', name:'TEST_RestoredCol', movie_ids:['r0'], created_at: now}], ['r1'])},
    {name:'backup-'+(now-86400000)+'-1-0-manual.json', time: now-86400000, movieCount:1, collectionCount:0, kind:'manual', data: mk([mv(9)], [], [])},
  ];
  localStorage.setItem('TEST_bk', JSON.stringify(seeds));
}
const read = () => JSON.parse(localStorage.getItem('TEST_bk') || '[]');
const write = (a) => localStorage.setItem('TEST_bk', JSON.stringify(a));
const bk = {
  backupSave: async ({data, movieCount, collectionCount, kind}) => {
    const calls = JSON.parse(localStorage.getItem('TEST_bk_calls') || '[]');
    calls.push({kind, movieCount, collectionCount, t: Date.now(), libAtCall: (localStorage.getItem('TEST_libstore')||'').length});
    localStorage.setItem('TEST_bk_calls', JSON.stringify(calls));
    const t = Date.now();
    let a = read(); a.push({name:'backup-'+t+'-'+movieCount+'-'+collectionCount+'-'+kind+'.json', time:t, movieCount, collectionCount, kind, data});
    a.sort((x,y)=>y.time-x.time);
    const biggest = a.reduce((m,b)=> b.movieCount > m.movieCount ? b : m, a[0]);
    const keep = a.slice(0,5); if (!keep.includes(biggest)) keep.push(biggest);
    write(keep);
    return {ok:true};
  },
  backupList: async () => read().sort((x,y)=>y.time-x.time).map(({name,time,movieCount,collectionCount,kind}) => ({name,time,movieCount,collectionCount,kind})),
  backupLoad: async (name) => { const b = read().find(x=>x.name===name); return b ? {ok:true, data:b.data} : {ok:false}; },
};
const base = window.electronAPI;
if (base) {
  window.electronAPI = new Proxy({}, {get:(t,k)=> (k in bk) ? bk[k] : base[k], has:(t,k)=> (k in bk) || (k in base)});
} else {
  window.electronAPI = bk;
}
})();
"""

async def bk_state(page):
    return await page.evaluate("""() => ({calls: JSON.parse(localStorage.getItem('TEST_bk_calls')||'[]'), list: JSON.parse(localStorage.getItem('TEST_bk')||'[]').map(b=>({name:b.name, kind:b.kind, m:b.movieCount, c:b.collectionCount})), daily: localStorage.getItem('obsidian_cinema_last_daily_backup'), today: new Date().toDateString()})""")
