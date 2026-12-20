# iter67: signed-in web Account dashboard, Download guide modal, web Upgrade page prices (free web user)
# exec in browser_automation with g={'page':page,'LANG':'de'}
A = {}
ERRS = []
page.on("pageerror", lambda e: ERRS.append(str(e)))

async def esc():
    await page.keyboard.press("Escape"); await page.wait_for_timeout(400)

async def login(base, token="test_free_session_token"):
    host = base.split('/')[2]
    await page.context.add_cookies([{"name": "session_token", "value": token, "domain": host, "path": "/", "secure": True, "httpOnly": True}])

async def set_lang(base, lang):
    await page.goto(base); await page.wait_for_timeout(800)
    await page.evaluate("l => { if (l==='en') localStorage.removeItem('obsidian_cinema_language'); else localStorage.setItem('obsidian_cinema_language', l); localStorage.setItem('obsidian_cinema_language_tip_seen','1'); }", LANG)
    await page.reload(); await page.wait_for_timeout(4000)

async def dashboard(base):
    await set_lang(base, LANG)
    d = page.locator('[data-testid="account-dashboard"]')
    A['dash_found'] = await d.count()
    A['dash'] = (await d.inner_text()).replace("\n", " | ")[:3000] if A['dash_found'] else (await page.locator('body').inner_text())[:600]
    A['sidebar'] = (await page.locator('aside, nav').first.inner_text()).replace("\n", " | ")[:600] if await page.locator('aside, nav').count() else None
    A['upgrade_btn'] = (await page.locator('[data-testid="upgrade-btn"]').inner_text()) if await page.locator('[data-testid="upgrade-btn"]').count() else None
    await page.screenshot(path=".screenshots/iter67_dash_%s.jpg" % LANG, quality=40, full_page=False)
    try:
        await page.locator('[data-testid="download-desktop-btn"]').click(); await page.wait_for_timeout(1500)
        m = page.locator('[data-testid="download-guide-modal"]')
        A['dl_modal'] = (await m.inner_text()).replace("\n", " | ")[:2500]
        await page.screenshot(path=".screenshots/iter67_dlmodal_%s.jpg" % LANG, quality=40, full_page=False)
        # walk steps
        for k in range(4):
            b = page.locator('[data-testid="download-guide-modal"] button:has-text("%s")' % ("Next" if LANG == 'en' else ""))
            break
        await esc()
    except Exception as e:
        A['dl_err'] = str(e)[:200]
    return A

async def upgrade(base):
    await page.goto(base + 'upgrade'); await page.wait_for_timeout(4000)
    A['upgrade_url'] = page.url
    A['upgrade'] = (await page.locator('body').inner_text()).replace("\n", " | ")[:3500]
    await page.screenshot(path=".screenshots/iter67_upgrade_%s.jpg" % LANG, quality=40, full_page=False)
    return A
