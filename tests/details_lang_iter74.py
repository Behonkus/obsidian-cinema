# iter74 retest: re-match / reset in de restores English title (englishTitle), tmdb_title follows details lang; exec'd after details_lang_confirm.py + details_lang_chain_iter73.py (g namespace)
async def rematch(cid):
    await open_card(cid)
    await page.click('[data-testid=poster-search-tab]')
    await page.wait_for_timeout(400)
    await page.fill('[data-testid=poster-search-input]', 'EN Title 599')
    await page.press('[data-testid=poster-search-input]', 'Enter')
    await page.wait_for_selector('[data-testid=poster-result-movie-599]', timeout=8000)
    await page.click('[data-testid=poster-result-movie-599]')
    await page.wait_for_timeout(1500)
    await page.keyboard.press('Escape'); await page.wait_for_timeout(500)

async def reset(cid):
    await open_card(cid)
    await page.click('[data-testid=reset-metadata-btn]')
    await page.wait_for_timeout(800)
    await page.keyboard.press('Escape'); await page.wait_for_timeout(500)
