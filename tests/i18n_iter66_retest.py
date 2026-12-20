# iter66: retest of iter65 i18n fixes (collections badge/delete/colours/testids, folders, license, web upgrade, PDF rating).
# exec after i18n_iter62_plurals_numbers.py and i18n_iter65_pages_pdf_tip.py in the same globals g={'page':page,'LANG':'de'}
import re
Y = {}

async def extra(base):
    # Collections: badge, colour titles, menu testids, delete dialog
    await page.evaluate("cols => localStorage.setItem('obsidian_cinema_collections', cols)", COLS)
    await page.goto(base + '#/collections'); await page.reload(); await page.wait_for_timeout(2500)
    Y['card'] = (await page.locator('[data-testid="collection-card-testcol1"]').inner_text()).replace("\n", " | ")
    await page.locator('[data-testid="collection-card-testcol1"] button').first.click(); await page.wait_for_timeout(500)
    Y['menu_testids'] = [await page.locator('[data-testid="collection-%s-testcol1"]' % k).count() for k in ('edit', 'delete', 'pdf')]
    await page.locator('[data-testid="collection-delete-testcol1"]').click(); await page.wait_for_timeout(600)
    Y['delete_dialog'] = (await page.locator('[role="alertdialog"]').inner_text()).replace("\n", " | ")
    await esc()
    await page.locator('[data-testid="create-collection-btn"]').click(); await page.wait_for_timeout(600)
    Y['colour_titles'] = await page.evaluate("[...document.querySelectorAll('[role=dialog] button[title]')].map(b=>b.title)")
    await esc()
    # Folder area: drive editor + dropdowns
    await page.goto(base + '#/'); await page.wait_for_timeout(2500)
    Y['dir_cat_labels'] = await page.locator('[data-testid^="dir-cat-"]:not([data-testid^="dir-cat-menu"]):not([data-testid^="dir-cat-all"]):not([data-testid^="dir-cat-item"])').all_inner_texts()
    menus = page.locator('[data-testid^="dir-cat-"]:not([data-testid^="dir-cat-menu"]):not([data-testid^="dir-cat-all"]):not([data-testid^="dir-cat-item"])')
    hints = []
    for k in range(min(await menus.count(), 4)):
        await menus.nth(k).click(); await page.wait_for_timeout(400)
        m = page.locator('[data-testid^="dir-cat-menu-"]')
        if await m.count(): hints.append((await m.first.inner_text()).replace("\n", " | ")[:200])
        await esc()
    Y['dir_cat_menus'] = hints
    try:
        await page.locator('[data-testid="manage-dirs-btn"]').first.click(); await page.wait_for_timeout(1000)
        dlg = page.locator('[role="alertdialog"], [role="dialog"]').first
        Y['manage_folders'] = (await dlg.inner_text()).replace("\n", " | ")[:1500]
        await page.screenshot(path=".screenshots/iter66_folders_%s.jpg" % LANG, quality=40, full_page=False)
        await esc()
    except Exception as e:
        Y['manage_err'] = str(e)[:200]
    # License activation
    await page.goto(base + '#/activate'); await page.wait_for_timeout(2500)
    Y['activate'] = (await page.locator('body').inner_text()).replace("\n", " | ")[:1800]
    await page.screenshot(path=".screenshots/iter66_activate_%s.jpg" % LANG, quality=40, full_page=False)
    return Y

async def web_upgrade(base):
    # Web UpgradePage as a free web user (no electronAPI)
    ctx = page.context
    host = base.split('/')[2]
    await ctx.add_cookies([{"name": "session_token", "value": "test_free_session_token", "domain": host, "path": "/", "secure": True, "httpOnly": True}])
    await page.goto(base); await page.wait_for_timeout(1500)
    await page.evaluate("l => { if (l==='en') localStorage.removeItem('obsidian_cinema_language'); else localStorage.setItem('obsidian_cinema_language', l); localStorage.setItem('obsidian_cinema_language_tip_seen','1'); }", LANG)
    await page.reload(); await page.wait_for_timeout(3500)
    up = page.locator('a[href*="upgrade"], button:has-text("Pro")')
    Y['upgrade_links'] = await up.all_inner_texts()
    await up.first.click(); await page.wait_for_timeout(4000)
    Y['web_url'] = page.url
    Y['web_nav'] = (await page.locator('nav').first.inner_text()).replace("\n", " | ")[:400] if await page.locator('nav').count() else None
    Y['web_upgrade'] = (await page.locator('main').first.inner_text() if await page.locator('main').count() else await page.locator('body').inner_text()).replace("\n", " | ")[:3500]
    await page.screenshot(path=".screenshots/iter66_webupgrade_%s.jpg" % LANG, quality=40, full_page=False)
    return Y
