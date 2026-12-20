# iter67: desktop What's New tour 1.8.0 replay (Settings -> About), license activation price, EULA page translation
# exec after i18n_iter62_plurals_numbers.py and i18n_iter65_pages_pdf_tip.py in g={'page':page,'LANG':'de'}
T = {}

async def tour(base):
    await page.goto(base + '#/settings'); await page.wait_for_timeout(2500)
    btn = page.locator('[data-testid="settings-replay-tour-btn"]')
    if not await btn.count():
        # About may be a tab
        tab = page.locator('[role="tab"]').last
        await tab.click(); await page.wait_for_timeout(800)
    await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
    tour_el = page.locator('[data-testid="whats-new-tour"]')
    T['tour_open'] = await tour_el.count()
    T['dots'] = await page.locator('[data-testid^="tour-dot-"]').count()
    slides = []
    for k in range(T['dots']):
        await page.wait_for_timeout(500)
        txt = (await tour_el.inner_text()).replace("\n", " | ")
        nxt = await page.locator('[data-testid="tour-next-btn"]').count()
        done = await page.locator('[data-testid="tour-done-btn"]').count()
        slides.append({"i": k, "text": txt[:600], "next": nxt, "done": done})
        if k == 1:
            await page.screenshot(path=".screenshots/iter67_tour_lang_%s.jpg" % LANG, quality=40, full_page=False)
        if k == T['dots'] - 1:
            await page.screenshot(path=".screenshots/iter67_tour_last_%s.jpg" % LANG, quality=40, full_page=False)
            # pressing Next on last slide: does anything happen?
            if nxt:
                await page.locator('[data-testid="tour-next-btn"]').click(); await page.wait_for_timeout(600)
                T['after_last_next_still_open'] = await tour_el.count()
                T['after_last_next_title'] = await page.locator('[data-testid="tour-slide-title"]').inner_text()
        elif nxt:
            await page.locator('[data-testid="tour-next-btn"]').click()
    T['slides'] = slides
    T['skip_visible'] = await page.locator('[data-testid="tour-skip-btn"]').is_visible()
    await page.keyboard.press("Escape"); await page.wait_for_timeout(600)
    T['closed'] = await tour_el.count() == 0
    return T

async def activate(base):
    await page.goto(base + '#/activate'); await page.wait_for_timeout(2500)
    b = page.locator('text=/\\(.*\\$.*\\)/')
    T['activate_price_texts'] = await b.all_inner_texts()
    return T

async def eula(base):
    await page.evaluate("localStorage.removeItem('obsidian_cinema_eula_accepted')")
    await page.goto(base + '#/'); await page.reload(); await page.wait_for_timeout(3000)
    e = page.locator('[data-testid="eula-page"]')
    T['eula_found'] = await e.count()
    if T['eula_found']:
        T['eula_text_head'] = (await e.inner_text()).replace("\n", " | ")[:500]
        T['eula_text_tail'] = (await e.inner_text()).replace("\n", " | ")[-400:]
        await page.screenshot(path=".screenshots/iter67_eula_%s.jpg" % LANG, quality=40, full_page=False)
    await page.evaluate("localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0')")
    return T
