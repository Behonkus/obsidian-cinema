# iter81: runtime i18n + DirMovePreview checks. exec after missing_move_poster_iter80.py
async def check_lang(browser, base, lang):
    res = {}
    # Settings: relink steps + Missing files hint
    ctx = await browser.new_context(viewport={"width": 1920, "height": 1080})
    await ctx.add_init_script(make_init('missing', pe=True, lang=lang))
    p = await ctx.new_page()
    await p.goto(base + "/settings#/settings"); await p.wait_for_timeout(2500)
    res['relink_step1'] = (await p.locator('[data-testid="relink-steps"] li').first.text_content())
    res['relink_btn'] = (await p.locator('[data-testid="relink-scan-btn"]').text_content()).strip()
    res['relink_tip'] = await p.locator('[data-testid="relink-tip"]').text_content()
    await p.click('[data-testid="missing-files-scan-btn"]', force=True)
    await p.wait_for_selector('[data-testid="missing-files-results"]', timeout=15000)
    res['missing_hint'] = await p.locator('[data-testid="missing-files-results"] p.text-\\[11px\\]').first.text_content()
    await ctx.close()
    # Library: rename dialog
    ctx = await browser.new_context(viewport={"width": 1920, "height": 1080})
    await ctx.add_init_script(make_init('rename', pe=True, lang=lang, ofd='L:\\V'))
    p = await ctx.new_page()
    await p.goto(base + "/settings#/"); await p.wait_for_timeout(2500)
    await p.click('[data-testid="manage-dirs-btn"]', force=True); await p.wait_for_timeout(600)
    await p.click('[data-testid="dir-mgr-rename-0"]', force=True); await p.wait_for_timeout(1200)
    res['rename_input'] = await p.input_value('[data-testid="dir-rename-input"]')
    res['preview_on_open'] = await p.locator('[data-testid="dir-move-preview"]').count()
    res['pe_calls_on_open'] = await p.evaluate("() => window.__peCalls.length")
    await p.fill('[data-testid="dir-rename-input"]', 'K:\\V\\'); await p.wait_for_timeout(700)
    res['preview_trailing_slash'] = await p.locator('[data-testid="dir-move-preview"]').count()
    await p.fill('[data-testid="dir-rename-input"]', 'k:\\v'); await p.wait_for_timeout(700)
    res['preview_case'] = await p.locator('[data-testid="dir-move-preview"]').count()
    await p.click('[data-testid="dir-rename-browse-btn"]', force=True); await p.wait_for_timeout(1200)
    res['after_browse_check'] = await p.locator('[data-testid="dir-move-check"]').text_content() if await p.locator('[data-testid="dir-move-check"]').count() else None
    await p.fill('[data-testid="dir-rename-input"]', 'M:\\V'); await p.wait_for_timeout(1200)
    res['amber_check'] = await p.locator('[data-testid="dir-move-check"]').text_content() if await p.locator('[data-testid="dir-move-check"]').count() else None
    await ctx.close()
    # Poster panel text
    ctx = await browser.new_context(viewport={"width": 1920, "height": 1080})
    await ctx.add_init_script(make_init('poster', pe=True, lang=lang))
    p = await ctx.new_page()
    await p.goto(base + "/settings#/"); await p.wait_for_timeout(2500)
    await p.click('[data-testid="movie-card-p1"]', force=True, position={"x": 30, "y": 100}); await p.wait_for_timeout(800)
    await p.click('[data-testid="poster-auto-tab"]', force=True); await p.wait_for_timeout(500)
    res['desc'] = await p.locator('[data-testid="auto-poster-maker"] p').first.text_content()
    res['tag_ph'] = await p.get_attribute('[data-testid="auto-poster-tagline-input"]', 'placeholder')
    res['shuffle'] = (await p.locator('[data-testid="auto-poster-shuffle-btn"]').text_content()).strip()
    res['use'] = (await p.locator('[data-testid="auto-poster-use-btn"]').text_content()).strip()
    await p.click('[data-testid="auto-poster-style-still"]', force=True); await p.wait_for_timeout(300)
    res['shuffle_still_loading'] = (await p.locator('[data-testid="auto-poster-shuffle-btn"]').text_content()).strip()
    await p.wait_for_timeout(6000)
    res['shuffle_still_after'] = (await p.locator('[data-testid="auto-poster-shuffle-btn"]').text_content()).strip()
    res['still_error'] = await p.locator('[data-testid="auto-poster-still-error"]').text_content() if await p.locator('[data-testid="auto-poster-still-error"]').count() else None
    await p.screenshot(path=f".screenshots/auto_{lang}.jpg", quality=40, full_page=False)
    await p.click('[data-testid="auto-poster-style-classic"]', force=True)
    await ctx.close()
    for k, v in res.items():
        print(f"[{lang}] {k}: {v}")
    return res
