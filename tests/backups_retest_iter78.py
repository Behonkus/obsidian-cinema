# Iteration 78: retest of iteration 77 fixes (de/uk splash text, collection plurals, backup list refresh on oc-backups-updated, Manual badge, app-language times, restore dialog). exec'd after welcome_flash_iter75.py, trash_collections_iter76.py, backups_iter77.py
def lang_init(lang, cols=None, slow_license_ms=0):
    # Forces app language every load; optionally seeds N collections once and delays getLicense so the React StartupSplash is visible
    return """
(function(){
localStorage.setItem('obsidian_cinema_language', '%s');
const COLS = %s;
if (COLS !== null && !sessionStorage.getItem('TEST_init_cols')) {
  sessionStorage.setItem('TEST_init_cols','1');
  const a = []; for (let i = 0; i < COLS; i++) a.push({id:'tc'+i, name:'TEST_Col'+i, movie_ids:['n'+i], created_at: Date.now()});
  localStorage.setItem('obsidian_cinema_collections', JSON.stringify(a));
}
const SLOW = %d;
if (SLOW && window.electronAPI) {
  const base = window.electronAPI;
  window.electronAPI = new Proxy({}, {get:(t,k)=> k === 'getLicense' ? (async()=>{ await new Promise(r=>setTimeout(r,SLOW)); return base.getLicense(); }) : base[k], has:(t,k)=> k in base});
}
})();
""" % (lang, "null" if cols is None else str(cols), slow_license_ms)

async def rows_text(page):
    return await page.evaluate("""() => Array.from(document.querySelectorAll('[data-testid^="backup-row-"]')).map(e => e.innerText.replace(/\\s+/g,' ').trim())""")
