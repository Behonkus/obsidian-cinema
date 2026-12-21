# Iteration 76: trash + collections survive LocalLibraryPage mount (lazy useState); 30-day trash purge; WelcomeGuide regression. exec'd inside browser_automation after welcome_flash_iter75.py
EXTRA_INIT = """
(function(){
if (sessionStorage.getItem('TEST_init2')) return;
sessionStorage.setItem('TEST_init2','1');
const now = Date.now();
localStorage.setItem('obsidian_cinema_trash', JSON.stringify([
  {id:'t1', title:'TEST Trashed', file_path:'D:/Movies/t1.mkv', file_name:'t1.mkv', deleted_at: now-1000, genres:[]},
  {id:'t_old', title:'TEST Old Trashed', file_path:'D:/Movies/t2.mkv', file_name:'t2.mkv', deleted_at: now-31*24*3600*1000, genres:[]}
]));
localStorage.setItem('obsidian_cinema_collections', JSON.stringify([{id:'c1', name:'TEST_Collection', movie_ids:['n0','n1'], created_at: now}]));
})();
"""

async def read_keys(page):
    return await page.evaluate("""() => ({trash: localStorage.getItem('obsidian_cinema_trash'), cols: localStorage.getItem('obsidian_cinema_collections'), hits: localStorage.getItem('TEST_welcome_hits'), dirs: localStorage.getItem('obsidian_cinema_local_dirs')})""")
