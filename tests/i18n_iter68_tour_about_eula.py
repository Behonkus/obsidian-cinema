# iter68: 1.8.0 tour auto-open + finish (last:true), Settings→About 'New in' chips, EULA English-binding note. Desktop mocked via INIT from iter62.
# exec after i18n_iter62_plurals_numbers.py in g={'page':page,'LANG':..}; then await run68()
R68 = {}

async def newpage(init):
    p = await page.context.new_page()
    await p.set_viewport_size({"width": 1920, "height": 1080})
    await p.add_init_script(init)
    await p.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[]}'))
    await p.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    errs = []
    p.on("pageerror", lambda e: errs.append(str(e)))
    return p, errs

async def tour68(base):
    init = INIT.replace("localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');", "if(!sessionStorage.getItem('oc_seen')){sessionStorage.setItem('oc_seen','1');localStorage.setItem('obsidian_cinema_last_seen_version','1.7.10');}")
    p, errs = await newpage(init)
    await p.goto(base + '#/'); await p.wait_for_timeout(5000)
    t = p.locator('[data-testid="whats-new-tour"]')
    R68['auto_open'] = await t.count()
    if not R68['auto_open']:
        R68['body'] = (await p.locator('body').inner_text())[:300]; return
    n = await p.locator('[data-testid^="tour-dot-"]').count()
    R68['dots'] = n
    titles = []
    for k in range(n):
        await p.wait_for_timeout(500)
        titles.append(await p.locator('[data-testid="tour-slide-title"]').inner_text())
        if k < n - 1:
            await p.locator('[data-testid="tour-next-btn"]').click()
    R68['titles'] = titles
    R68['last_text'] = (await t.inner_text()).replace("\n", " | ")[:500]
    R68['last_next_btn'] = await p.locator('[data-testid="tour-next-btn"]').count()
    R68['last_guide_btn'] = await p.locator('[data-testid="tour-guide-btn"]').all_inner_texts()
    R68['last_done_btn'] = await p.locator('[data-testid="tour-done-btn"]').all_inner_texts()
    R68['skip_visible'] = await p.locator('[data-testid="tour-skip-btn"]').is_visible() if await p.locator('[data-testid="tour-skip-btn"]').count() else 'absent'
    await p.screenshot(path=".screenshots/iter68_tour_last_%s.jpg" % LANG, quality=40, full_page=False)
    await p.locator('[data-testid="tour-done-btn"]').click(); await p.wait_for_timeout(800)
    R68['closed_after_done'] = await t.count() == 0
    R68['seen_after_done'] = await p.evaluate("localStorage.getItem('obsidian_cinema_last_seen_version')")
    # reload: should not auto-open again
    await p.reload(); await p.wait_for_timeout(4000)
    R68['reopen_after_reload'] = await p.locator('[data-testid="whats-new-tour"]').count()
    # Replay from Settings → About, then Open User Guide
    await p.goto(base + '#/settings'); await p.wait_for_timeout(2500)
    btn = p.locator('[data-testid="settings-replay-tour-btn"]')
    if not await btn.is_visible():
        await p.locator('[role="tab"]').last.click(); await p.wait_for_timeout(800)
    chips = p.locator('[data-testid="settings-new-in-version"]')
    R68['about_chips'] = (await chips.inner_text()).replace("\n", " | ") if await chips.count() else None
    await chips.scroll_into_view_if_needed()
    await p.screenshot(path=".screenshots/iter68_about_%s.jpg" % LANG, quality=40, full_page=False)
    await btn.scroll_into_view_if_needed(); await btn.click(); await p.wait_for_timeout(1000)
    for k in range(n - 1):
        await p.locator('[data-testid="tour-next-btn"]').click(); await p.wait_for_timeout(350)
    await p.locator('[data-testid="tour-guide-btn"]').click(); await p.wait_for_timeout(1500)
    R68['closed_after_guide'] = await p.locator('[data-testid="whats-new-tour"]').count() == 0
    R68['guide_dialog'] = await p.locator('[role="dialog"]').count()
    R68['errs'] = errs[:5]
    await p.close()

async def eula68(base):
    init = INIT.replace("localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');", "")
    p, errs = await newpage(init)
    await p.goto(base + '#/'); await p.evaluate("localStorage.removeItem('obsidian_cinema_eula_accepted')"); await p.reload(); await p.wait_for_timeout(4000)
    e = p.locator('[data-testid="eula-page"]')
    R68['eula_found'] = await e.count()
    note = p.locator('[data-testid="eula-english-note"]')
    R68['eula_note'] = (await note.inner_text()) if await note.count() else None
    if R68['eula_found']:
        await p.screenshot(path=".screenshots/iter68_eula_%s.jpg" % LANG, quality=40, full_page=False)
    R68['eula_errs'] = errs[:3]
    await p.evaluate("localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0')")
    await p.close()

async def run68(base):
    for name, fn in [('tour', tour68), ('eula', eula68)]:
        try:
            await fn(base)
        except Exception as ex:
            R68[name + '_ERR'] = str(ex)[:300]
    return R68
