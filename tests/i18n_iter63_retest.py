# iter63: retest of iter62 leftovers (num1 ratings, tg in lobby/genre manager/dots, trn in DirectorInsights/actors, chars, update notice, dates). exec after i18n_iter62_plurals_numbers.py
async def extras():
    X = {}
    base = page.url.split('#')[0]
    X['dates'] = await page.evaluate("[new Date(2026,11,20).toLocaleDateString(), new Date(2026,11,20,14,5).toLocaleString(), new Date(2026,11,20,14,5).toLocaleTimeString(), new Date(2026,11,20).toLocaleDateString('en-US')]")
    await page.goto(base + '#/'); await page.wait_for_timeout(3500)
    body = await page.locator('body').inner_text()
    import re
    X['update_notice'] = re.findall(r"[^\n]*(?:Library updated|Updating library|up to date|Bibliothek|Бібліотек|bibliothèque|biblioteca|Alles|Все|Tout|Todo)[^\n]*", body)[:6]
    X['m1_card'] = (await page.locator('[data-testid="movie-card-m1"]').inner_text())[:120].replace("\n", " | ")
    X['dots_title'] = await page.locator('[data-testid="movie-card-m1"] [data-testid="genre-dots"]').first.get_attribute('title') if await page.locator('[data-testid="movie-card-m1"] [data-testid="genre-dots"]').count() else None
    # detail rating
    await page.locator('[data-testid="movie-card-m2"]').click(); await page.wait_for_timeout(1200)
    dlg = await page.locator('[role="dialog"]').first.inner_text() if await page.locator('[role="dialog"]').count() else ''
    X['detail_rating'] = re.findall(r"★[^\n]*", dlg)[:3]
    await page.screenshot(path=".screenshots/iter63_detail_%s.jpg" % LANG, quality=40, full_page=False)
    await esc(); await esc()
    # lobby labels
    await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1200)
    X['lobby_genres'] = await page.locator('[data-testid^="lobby-playlist-genre-"]').evaluate_all("els => els.map(e => e.dataset.testid + '=' + e.innerText.replace(/\\n/g,' '))")
    await esc(); await esc()
    # stats
    await page.goto(base + '#/stats'); await page.wait_for_timeout(2500)
    for y in range(0, 12000, 600):
        await page.mouse.wheel(0, 600); await page.wait_for_timeout(120)
    await page.wait_for_timeout(2500)
    txt = await page.locator('[data-testid="stats-page"]').inner_text()
    X['stats_top'] = txt[:400].replace("\n", " | ")
    X['stars'] = sorted(set(re.findall(r"★ ?[\d.,]+", txt)))[:12]
    X['director_range'] = (await lib_text('[data-testid="director-range"]') or "")[:300].replace("\n", " | ")
    X['title_len'] = (await lib_text('[data-testid="title-length-records"]') or "")[:300].replace("\n", " | ")
    X['binge'] = (await lib_text('[data-testid="binge-score"]') or "").replace("\n", " | ")
    X['films_words'] = re.findall(r"\d+ (?:films?|Filme?n?|películas?|фільм\w*)", txt)[:12]
    X['date_like'] = re.findall(r"\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b", txt)[:6]
    X['english_leftovers'] = [w for w in [' films', ' chars', 'directors across', 'Library updated', 'Everything is up to date'] if w in txt]
    await page.screenshot(path=".screenshots/iter63_stats_%s.jpg" % LANG, quality=40, full_page=False)
    return X
