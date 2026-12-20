# iter64: retest of iter63 leftovers (FunStats rarest/alpha tooltip/Binge Clock unit words, Year toast, num1 in Lobby/Detail/Filmography, growth chart months). exec after i18n_iter62_plurals_numbers.py (uses INIT/esc/lib_text/ERRS)
import re
async def extras3():
    X = {}
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[],"cast":[],"crew":[]}'))
    await page.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    await page.reload(); await page.wait_for_timeout(4000)
    base = page.url.split('#')[0]
    # detail: rating + year toast + director filmography
    await page.locator('[data-testid="movie-card-m2"]').click(); await page.wait_for_timeout(1200)
    X['detail_stars'] = re.findall(r"★ ?[\d.,]+", await page.locator('body').inner_text())[:12]
    try:
        await page.locator('[data-testid="edit-year-btn"]').first.click(); await page.wait_for_timeout(300)
        await page.locator('[data-testid="edit-year-input"]').fill("1999")
        await page.locator('[data-testid="confirm-year-btn"]').click(); await page.wait_for_timeout(700)
        X['year_toast'] = await page.locator('[data-sonner-toast]').all_inner_texts()
        await page.wait_for_timeout(300)
        await page.locator('[data-testid="edit-year-btn"]').first.click(); await page.wait_for_timeout(300)
        await page.locator('[data-testid="edit-year-input"]').fill("")
        await page.locator('[data-testid="confirm-year-btn"]').click(); await page.wait_for_timeout(700)
        X['year_toast2'] = await page.locator('[data-sonner-toast]').all_inner_texts()
    except Exception as e:
        X['year_err'] = str(e)[:200]
    try:
        link = page.locator('[data-testid="movie-director-link-0"]')
        X['dir_link'] = await link.count()
        if await link.count():
            await link.first.click(); await page.wait_for_timeout(1500)
            X['filmography'] = (await page.locator('[data-testid="filmography-list"]').inner_text())[:300].replace("\n", " | ")
            await page.screenshot(path=".screenshots/iter64_filmo_%s.jpg" % LANG, quality=40, full_page=False)
    except Exception as e:
        X['filmo_err'] = str(e)[:200]
    await esc(); await esc(); await esc()
    # lobby banner rating
    try:
        await page.goto(base + '#/'); await page.wait_for_timeout(2500)
        await page.locator('a[href*="lobby=1"]').first.click(); await page.wait_for_timeout(1200)
        await page.locator('[data-testid="lobby-picker-start"]').click(); await page.wait_for_timeout(2500)
        banners = []
        for _ in range(6):
            if await page.locator('[data-testid="lobby-banner"]').count():
                banners.append((await page.locator('[data-testid="lobby-banner"]').inner_text()).replace("\n", " | ")[:150])
            await page.wait_for_timeout(1500)
        X['lobby_banners'] = list(dict.fromkeys(banners))
        await page.screenshot(path=".screenshots/iter64_lobby_%s.jpg" % LANG, quality=40, full_page=False)
        await page.keyboard.press("Escape"); await page.wait_for_timeout(800)
        if await page.locator('[data-testid="lobby-exit-btn"]').count():
            await page.mouse.move(500, 500); await page.locator('[data-testid="lobby-exit-btn"]').click(force=True)
    except Exception as e:
        X['lobby_err'] = str(e)[:200]
    # stats
    await page.goto(base + '#/stats'); await page.wait_for_timeout(2500)
    for y in range(0, 12000, 600):
        await page.mouse.wheel(0, 600); await page.wait_for_timeout(120)
    await page.wait_for_timeout(3000)
    X['rarest'] = (await lib_text('[data-testid="rarest-decade"]') or "").replace("\n", " | ")
    X['marathon'] = (await lib_text('[data-testid="marathon-mode"]') or "").replace("\n", " | ")
    X['alpha_titles'] = await page.locator('[data-testid^="alpha-"]').evaluate_all("els => els.slice(0,6).map(e => e.title)")
    X['decade_titles'] = await page.evaluate("[...document.querySelectorAll('[data-testid=stats-page] [title]')].map(e=>e.title).filter(t=>/\\d/.test(t) && !/^[A-Z#]: /.test(t)).slice(0,10)")
    X['axis_ticks'] = await page.evaluate("[...document.querySelectorAll('[data-testid=stats-page] .recharts-cartesian-axis-tick-value')].map(e=>e.textContent).slice(0,40)")
    txt = await page.locator('[data-testid="stats-page"]').inner_text()
    X['need2'] = [w for w in ['Need at least 2 movies'] if w in txt]
    X['english_unit_leftovers'] = re.findall(r"\b(?:hours?|days?|weeks?|months?|movies?)\b", txt)[:10] if LANG != 'en' else None
    await page.screenshot(path=".screenshots/iter64_stats_%s.jpg" % LANG, quality=40, full_page=False)
    await page.locator('[data-testid="marathon-mode"]').scroll_into_view_if_needed()
    await page.screenshot(path=".screenshots/iter64_marathon_%s.jpg" % LANG, quality=40, full_page=False)
    X['errors'] = ERRS
    return X
