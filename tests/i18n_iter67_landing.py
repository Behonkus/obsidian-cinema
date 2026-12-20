# iter67: translated website landing page (/), language picker/tip, prices, version badge, download guide modal, mobile overflow.
# exec in browser_automation with g={'page':page,'LANG':'de','W':1920}
import re
L = {}
ERRS = []
page.on("pageerror", lambda e: ERRS.append(str(e)))

async def esc():
    await page.keyboard.press("Escape"); await page.wait_for_timeout(400)

async def set_lang(base, lang, tip_seen=True):
    await page.goto(base); await page.wait_for_timeout(800)
    await page.evaluate("""([l,t]) => { if (l==='en') localStorage.removeItem('obsidian_cinema_language'); else localStorage.setItem('obsidian_cinema_language', l);
        if (t) localStorage.setItem('obsidian_cinema_language_tip_seen','1'); else localStorage.removeItem('obsidian_cinema_language_tip_seen'); }""", [lang, tip_seen])
    await page.reload(); await page.wait_for_timeout(3500)

async def hscroll():
    return await page.evaluate("""()=>{const w=document.documentElement.clientWidth;const out=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&e.offsetParent!==null&&(r.right>w+2)&&e.children.length===0&&e.innerText&&e.innerText.trim())out.push(e.tagName+':'+e.innerText.trim().slice(0,40)+':'+Math.round(r.right))});return {docW:document.documentElement.scrollWidth, vw:w, over:out.slice(0,12)}}""")

async def landing(base):
    await page.set_viewport_size({"width": W, "height": 1080 if W > 800 else 844})
    await set_lang(base, LANG)
    L['lang_attr'] = await page.evaluate("document.documentElement.lang")
    L['picker'] = await page.locator('[data-testid="language-picker-btn"]').count()
    # nav order: picker before Sign In
    L['nav_order'] = await page.evaluate("""()=>{const p=document.querySelector('[data-testid=language-picker-btn]'),s=document.querySelector('[data-testid=nav-signin-btn]');return p&&s? !!(p.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING):null}""")
    L['free_card'] = (await page.locator('[data-testid="pricing-free-card"]').inner_text()).replace("\n", " | ")
    L['pro_card'] = (await page.locator('[data-testid="pricing-pro-card"]').inner_text()).replace("\n", " | ")
    L['body'] = (await page.locator('[data-testid="landing-page"]').inner_text()).replace("\n", " | ")
    L['version_badges'] = re.findall(r'v?\d+\.\d+\.\d+', L['body'])
    L['overflow'] = await hscroll()
    await page.screenshot(path=".screenshots/iter67_landing_%s_%d.jpg" % (LANG, W), quality=40, full_page=False)
    # TMDB guide toggle
    try:
        await page.locator('[data-testid="tmdb-landing-guide-toggle"]').click(); await page.wait_for_timeout(600)
        L['tmdb_guide'] = (await page.locator('[data-testid="tmdb-landing-guide-content"]').inner_text()).replace("\n", " | ")[:1500]
    except Exception as e:
        L['tmdb_err'] = str(e)[:150]
    # Download guide modal
    try:
        btn = page.locator('[data-testid="nav-guide-link"]')
        if not await btn.is_visible():
            btn = page.locator('[data-testid="footer-guide-download"]')
        await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1500)
        m = page.locator('[data-testid="download-guide-modal"]')
        L['dl_modal'] = (await m.inner_text()).replace("\n", " | ")[:2500]
        await page.screenshot(path=".screenshots/iter67_dlmodal_%s_%d.jpg" % (LANG, W), quality=40, full_page=False)
        await esc()
    except Exception as e:
        L['dl_err'] = str(e)[:200]
    # language picker menu
    try:
        await page.locator('[data-testid="language-picker-btn"]').first.click(); await page.wait_for_timeout(500)
        L['picker_menu'] = (await page.locator('[data-testid="language-picker-menu"]').inner_text()).replace("\n", " | ")
        await page.screenshot(path=".screenshots/iter67_picker_%s_%d.jpg" % (LANG, W), quality=40, full_page=False)
        await esc()
    except Exception as e:
        L['picker_err'] = str(e)[:200]
    L['errs'] = ERRS[:5]
    return L

async def tip(base, nav_lang_note=""):
    await set_lang(base, 'en', tip_seen=False)
    t = page.locator('[data-testid="language-tip"]')
    L['tip_visible'] = await t.count() and await t.first.is_visible()
    L['tip_text'] = (await t.first.inner_text()).replace("\n", " | ") if L['tip_visible'] else None
    if L['tip_visible'] and await page.locator('[data-testid="language-tip-switch"]').count():
        await page.screenshot(path=".screenshots/iter67_tip_%d.jpg" % W, quality=40, full_page=False)
        await page.locator('[data-testid="language-tip-switch"]').click(); await page.wait_for_timeout(3500)
        L['after_switch_lang'] = await page.evaluate("[localStorage.getItem('obsidian_cinema_language'), document.documentElement.lang, localStorage.getItem('obsidian_cinema_language_tip_seen')]")
        L['after_switch_hero'] = (await page.locator('h1').first.inner_text())[:120]
    return L
