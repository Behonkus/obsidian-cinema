# iter63: rescan notice + rating toast + CountUp mid-animation checks. exec after i18n_iter62_plurals_numbers.py (uses INIT/esc)
import re
async def extras2():
    X = {}
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[]}'))
    await page.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    await page.reload(); await page.wait_for_timeout(1500)
    snaps = []
    for _ in range(14):
        b = await page.locator('body').inner_text()
        snaps += re.findall(r"[^\n]*(?:Library updated|Updating library|up to date|aktualisiert|Aktualisier|оновлен|Оновлен|à jour|actualiz|Actualiz|Mise à jour|added|removed|hinzugefügt|entfernt|додано|видалено|ajouté|supprimé|añadid|eliminad)[^\n]*", b)
        await page.wait_for_timeout(350)
    X['notice_seen'] = list(dict.fromkeys(snaps))[:10]
    # rating toast in detail
    await page.locator('[data-testid="movie-card-m2"]').click(); await page.wait_for_timeout(1200)
    btn = page.locator('[data-testid="edit-rating-btn"]')
    X['detail_rating_btn'] = (await btn.first.inner_text()) if await btn.count() else None
    if await btn.count():
        await btn.first.click(); await page.wait_for_timeout(300)
        await page.locator('[data-testid="edit-rating-input"]').fill("6.5")
        await page.locator('[data-testid="confirm-rating-btn"]').click(); await page.wait_for_timeout(600)
        X['rating_toast'] = await page.locator('[data-sonner-toast]').all_inner_texts()
        X['detail_rating_after'] = (await btn.first.inner_text()) if await btn.count() else None
    await page.screenshot(path=".screenshots/iter63_rating_%s.jpg" % LANG, quality=40, full_page=False)
    await esc(); await esc()
    # CountUp mid-animation on stats
    base = page.url.split('#')[0]
    await page.goto(base + '#/stats'); await page.wait_for_timeout(500)
    await page.locator('[data-testid="marathon-mode"]').scroll_into_view_if_needed()
    mids = []
    for _ in range(8):
        mids.append((await page.locator('[data-testid="marathon-mode"] .tabular-nums').all_inner_texts())[:4]); await page.wait_for_timeout(250)
    await page.wait_for_timeout(1500)
    mids.append((await page.locator('[data-testid="marathon-mode"] .tabular-nums').all_inner_texts())[:4])
    X['countup'] = mids
    X['done_count'] = await page.locator('[data-testid="marathon-mode"] .count-up-done').count()
    X['binge'] = (await page.locator('[data-testid="binge-score"]').inner_text()).replace("\n", " | ") if await page.locator('[data-testid="binge-score"]').count() else None
    txt = await page.locator('[data-testid="stats-page"]').inner_text()
    X['genres_badges'] = re.findall(r"\d+ (?:genres?|Genres?|géneros?|жанр\w*)", txt)[:5]
    X['percent'] = re.findall(r"[^\n]*%[^\n]*", txt)[:8]
    return X
