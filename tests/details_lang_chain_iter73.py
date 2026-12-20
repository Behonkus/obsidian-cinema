# iter73 retest: multi-hop de -> fr -> en keeps user edits; exec'd after details_lang_confirm.py harness (g namespace)
async def switch(lang, mode="switch"):
    await page.click('[data-testid=language-picker-btn]')
    await page.wait_for_timeout(400)
    await page.click(f'[data-testid=language-option-{lang}]')
    await page.wait_for_timeout(600)
    if lang == 'en':
        await page.wait_for_load_state('load'); return
    async with page.expect_navigation():
        await page.click(f'[data-testid=language-confirm-{mode}]')
    await page.wait_for_load_state('load')

async def open_card(cid):
    await page.click(f'[data-testid=movie-card-{cid}]')
    await page.wait_for_timeout(800)

async def rename(cid, txt):
    await open_card(cid)
    await page.click('[data-testid=movie-title-editable] span')
    await page.fill('[data-testid=edit-title-input]', txt)
    await page.press('[data-testid=edit-title-input]', 'Enter')
    await page.wait_for_timeout(500)
    await page.keyboard.press('Escape'); await page.wait_for_timeout(500)

async def edit_syn(cid, txt):
    await open_card(cid)
    await page.click('[data-testid=synopsis-editable]')
    await page.fill('[data-testid=edit-synopsis-input]', txt)
    await page.click('[data-testid=save-synopsis-btn]')
    await page.wait_for_timeout(500)
    await page.keyboard.press('Escape'); await page.wait_for_timeout(500)

async def set_storage(cid, patch):
    await page.evaluate("""([cid, patch]) => {
      for (const k of ['TEST_libstore','obsidian_cinema_local_movies']) {
        const raw = localStorage.getItem(k); if (!raw) continue;
        const l = JSON.parse(raw).map(m => m.id === cid ? {...m, ...patch} : m);
        localStorage.setItem(k, JSON.stringify(l));
      }}""", [cid, patch])
