# iter65: translated Collections/Folders/License/Upgrade pages, local decade labels, translated PDF export, language welcome tip.
# exec after i18n_iter62_plurals_numbers.py (uses INIT/LIB/esc/ERRS). g={'page':page,'LANG':'de'}
import json, re
_old = json.dumps(LIB)
LIB[0]["title"] = "Тіні забутих предків"
LIB[1]["title"] = "Über den Dächern – Café"
LIB[2]["tmdb_rating"] = 8.0
LIB[0]["genres"] = ["Horror", "Science Fiction", "Drama"]
INIT = INIT.replace(_old, json.dumps(LIB))
COLS = json.dumps([{"id": "testcol1", "name": "TEST_Колекція Über", "description": "TEST desc", "color": "#e11d48", "movie_ids": ["m1", "m2", "m3"], "created_at": "2026-01-01T00:00:00Z"}])
COL_INIT = "if (!sessionStorage.getItem('oc_cols')) { sessionStorage.setItem('oc_cols','1'); localStorage.setItem('obsidian_cinema_collections', %s); }" % json.dumps(COLS)
X = {}

async def setup():
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(INIT)
    await page.add_init_script(COL_INIT)
    await page.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[],"cast":[],"crew":[]}'))
    await page.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    await page.reload(); await page.wait_for_timeout(4000)
    return page.url.split('#')[0]

async def overflow_check(scope="body"):
    return await page.evaluate("""(s)=>{const out=[];document.querySelectorAll(s+' *').forEach(e=>{const st=getComputedStyle(e);if(e.children.length===0&&e.innerText&&e.innerText.trim()&&e.offsetParent!==null&&(e.scrollWidth>e.clientWidth+2)&&(st.overflow==='hidden'||st.textOverflow==='ellipsis'||st.overflowX==='hidden'))out.push(e.innerText.trim().slice(0,60))});return out.slice(0,15)}""", scope)

async def pages_text(base):
    await page.goto(base + '#/collections'); await page.wait_for_timeout(2000)
    X['collections_text'] = (await page.locator('[data-testid="collections-page"]').inner_text())[:1500]
    X['collections_overflow'] = await overflow_check('[data-testid="collections-page"]')
    # create
    await page.locator('[data-testid="create-collection-btn"]').click(); await page.wait_for_timeout(600)
    X['create_dialog'] = (await page.locator('[role="dialog"]').inner_text())[:600]
    await page.locator('[data-testid="collection-name-input"]').fill("TEST_Новая Колекція")
    await page.locator('[data-testid="collection-description-input"]').fill("TEST Beschreibung")
    await page.locator('[data-testid="confirm-create-btn"]').click(); await page.wait_for_timeout(1200)
    X['create_toast'] = await page.locator('[data-sonner-toast]').all_inner_texts()
    cols = json.loads(await page.evaluate("localStorage.getItem('obsidian_cinema_collections')") or "[]")
    X['stored_after_create'] = [c.get('name') for c in cols]
    new = [c for c in cols if c.get('name') == "TEST_Новая Колекція"]
    if new:
        cid = new[0]['id']
        card = page.locator('[data-testid="collection-card-%s"]' % cid)
        await card.locator('button').first.click(); await page.wait_for_timeout(500)
        X['card_menu'] = await page.locator('[role="menuitem"]').all_inner_texts()
        await page.locator('[role="menuitem"]').first.click(); await page.wait_for_timeout(600)
        X['edit_dialog'] = (await page.locator('[role="dialog"]').inner_text())[:600]
        await page.locator('#edit-name').fill("TEST_Umbenannt Ä")
        btns = await page.locator('[role="dialog"] button').all_inner_texts()
        X['edit_buttons'] = btns
        await page.locator('[role="dialog"] button.bg-primary').last.click(); await page.wait_for_timeout(1000)
        cols = json.loads(await page.evaluate("localStorage.getItem('obsidian_cinema_collections')") or "[]")
        X['stored_after_rename'] = [c.get('name') for c in cols]
        await card.locator('button').first.click(); await page.wait_for_timeout(500)
        await page.locator('[role="menuitem"]').nth(1).click(); await page.wait_for_timeout(600)
        X['delete_dialog'] = (await page.locator('[role="alertdialog"]').inner_text())[:500]
        await page.locator('[data-testid="confirm-delete-collection-btn"]').click(); await page.wait_for_timeout(1000)
        cols = json.loads(await page.evaluate("localStorage.getItem('obsidian_cinema_collections')") or "[]")
        X['stored_after_delete'] = [c.get('name') for c in cols]
    await page.screenshot(path=".screenshots/iter65_collections_%s.jpg" % LANG, quality=40, full_page=False)
    # Manage folders dialog on the library
    await page.goto(base + '#/'); await page.wait_for_timeout(2500)
    try:
        await page.locator('[data-testid="manage-dirs-btn"]').first.click(); await page.wait_for_timeout(1000)
        X['manage_folders'] = (await page.locator('[role="alertdialog"], [role="dialog"]').first.inner_text())[:1500]
        X['manage_overflow'] = await overflow_check('[role="alertdialog"]')
        await page.screenshot(path=".screenshots/iter65_folders_%s.jpg" % LANG, quality=40, full_page=False)
        await esc()
    except Exception as e:
        X['manage_err'] = str(e)[:200]
    # Directory category dropdowns (empty-type hint)
    try:
        menus = page.locator('[data-testid^="dir-cat-"]:not([data-testid^="dir-cat-menu"]):not([data-testid^="dir-cat-all"])')
        X['dir_cats'] = await menus.all_inner_texts()
        hints = []
        for k in range(min(await menus.count(), 5)):
            await menus.nth(k).click(); await page.wait_for_timeout(400)
            m = page.locator('[data-testid^="dir-cat-menu-"]')
            if await m.count(): hints.append((await m.first.inner_text())[:200])
            await esc()
        X['dir_cat_menus'] = hints
    except Exception as e:
        X['dircat_err'] = str(e)[:200]
    # License activation + /upgrade (desktop -> activation page)
    for route in ['#/activate', '#/upgrade']:
        await page.goto(base + route); await page.wait_for_timeout(2500)
        X['page_' + route] = (await page.locator('body').inner_text())[:2000]
        X['overflow_' + route] = await overflow_check('body')
        await page.screenshot(path=".screenshots/iter65_%s_%s.jpg" % (route[2:], LANG), quality=40, full_page=False)
    return X

async def decades(base):
    await page.goto(base + '#/stats'); await page.wait_for_timeout(2500)
    for y in range(0, 12000, 600):
        await page.mouse.wheel(0, 600); await page.wait_for_timeout(100)
    await page.wait_for_timeout(2000)
    X['ticks'] = await page.evaluate("[...document.querySelectorAll('.recharts-cartesian-axis-tick-value')].map(e=>e.textContent).filter(t=>/19|20/.test(t))")
    loc = page.locator('[data-testid="rarest-decade"]')
    X['rarest'] = (await loc.inner_text()).replace("\n", " | ") if await loc.count() else None
    return X

async def pdf(base, layout, source='library'):
    if source == 'library':
        await page.goto(base + '#/'); await page.wait_for_timeout(2500)
        await page.locator('[data-testid="library-tools-btn"]').click(); await page.wait_for_timeout(500)
        await page.locator('[data-testid="pdf-export-trigger"]').click(); await page.wait_for_timeout(800)
    else:
        await page.evaluate("cols => localStorage.setItem('obsidian_cinema_collections', cols)", COLS)
        await page.goto(base + '#/collections'); await page.reload(); await page.wait_for_timeout(2500)
        X['col_card_text'] = (await page.locator('[data-testid="collection-card-testcol1"]').inner_text()).replace("\n", " | ")
        await page.locator('[data-testid="collection-card-testcol1"] button').first.click(); await page.wait_for_timeout(500)
        await page.locator('[role="menuitem"]').nth(2).click(); await page.wait_for_timeout(1000)
    dlg = page.locator('[role="dialog"]')
    X['pdf_dialog_%s_%s' % (source, layout)] = (await dlg.inner_text())[:500] if await dlg.count() else None
    await page.locator('[data-testid="pdf-layout-%s" ]' % layout).click(); await page.wait_for_timeout(300)
    if layout == 'list':
        for f in ['file_name', 'cast']:
            await page.locator('[data-testid="pdf-field-%s"]' % f).click()
    async with page.expect_download(timeout=30000) as dl:
        await page.locator('[data-testid="pdf-export-btn"]').click()
    d = await dl.value
    path = "/tmp/iter65_%s_%s_%s.pdf" % (LANG, source, layout)
    await d.save_as(path)
    X['pdf_%s_%s' % (source, layout)] = [d.suggested_filename, path]
    return X

async def run65():
    base = await setup()
    for name, fn in [('pages', lambda: pages_text(base)), ('decades', lambda: decades(base)), ('pdf_list', lambda: pdf(base, 'list')),
                     ('pdf_grid', lambda: pdf(base, 'grid')), ('pdf_col', lambda: pdf(base, 'list', 'collection'))]:
        try:
            await fn()
        except Exception as e:
            X[name + '_err'] = str(e)[:300]
            await esc(); await esc()
    X['errors'] = ERRS
    return X

NAV = "Object.defineProperty(Navigator.prototype,'language',{get:()=>sessionStorage.getItem('oc_navlang')||'uk-UA'});"
async def tip_state():
    t = page.locator('[data-testid="language-tip"]')
    if not await t.count() or not await t.first.is_visible():
        return {"visible": False}
    box = await t.first.bounding_box()
    clip = await page.evaluate("""() => { const t=document.querySelector('[data-testid=language-tip]'); const r=t.getBoundingClientRect();
      const pts=[[r.left+6,r.top+6],[r.right-6,r.top+6],[r.left+6,r.bottom-6],[r.right-6,r.bottom-6],[r.left+r.width/2,r.top+r.height/2]];
      return pts.map(([x,y])=>{const e=document.elementFromPoint(x,y); return !!(e && t.contains(e));}); }""")
    sw = page.locator('[data-testid="language-tip-switch"]')
    return {"visible": True, "box": box, "corners_on_top": clip, "text": (await t.first.inner_text()).replace("\n", " | "),
            "switch": (await sw.inner_text()) if await sw.count() else None}

async def tip_tests():
    T = {}
    await page.set_viewport_size({"width": 1920, "height": 1080})
    await page.add_init_script(NAV)
    await page.add_init_script(INIT)
    await page.route("**/api.themoviedb.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"results":[],"genres":[]}'))
    await page.route("**/image.tmdb.org/**", lambda r: r.fulfill(status=404, body=''))
    await page.evaluate("localStorage.removeItem('obsidian_cinema_language_tip_seen')")
    await page.reload(); await page.wait_for_timeout(3500)
    T['keys'] = await page.evaluate("[localStorage.getItem('obsidian_cinema_language'), localStorage.getItem('obsidian_cinema_language_tip_seen'), navigator.language]")
    T['expanded'] = await tip_state()
    await page.screenshot(path=".screenshots/iter65_tip_expanded.jpg", quality=40, full_page=False)
    await page.locator('[data-testid="language-tip-ok"]').click(); await page.wait_for_timeout(400)
    T['after_ok'] = (await tip_state())['visible']
    T['seen_key'] = await page.evaluate("localStorage.getItem('obsidian_cinema_language_tip_seen')")
    await page.reload(); await page.wait_for_timeout(3000)
    T['after_reload_ok'] = (await tip_state())['visible']
    # close X
    await page.evaluate("localStorage.removeItem('obsidian_cinema_language_tip_seen')"); await page.reload(); await page.wait_for_timeout(3000)
    await page.locator('[data-testid="language-tip-close"]').click(); await page.wait_for_timeout(400)
    T['after_close'] = [(await tip_state())['visible'], await page.evaluate("localStorage.getItem('obsidian_cinema_language_tip_seen')")]
    # menu open dismisses
    await page.evaluate("localStorage.removeItem('obsidian_cinema_language_tip_seen')"); await page.reload(); await page.wait_for_timeout(3000)
    await page.locator('[data-testid="language-picker-btn"]').first.click(); await page.wait_for_timeout(600)
    T['after_menu'] = [(await tip_state())['visible'], await page.evaluate("localStorage.getItem('obsidian_cinema_language_tip_seen')"), await page.locator('[data-testid="language-picker-menu"]').count()]
    await esc()
    # collapsed sidebar
    await page.evaluate("localStorage.removeItem('obsidian_cinema_language_tip_seen')"); await page.reload(); await page.wait_for_timeout(3000)
    await page.locator('[data-testid="toggle-sidebar-btn"]').click(); await page.wait_for_timeout(1000)
    T['collapsed'] = await tip_state()
    await page.screenshot(path=".screenshots/iter65_tip_collapsed.jpg", quality=40, full_page=False)
    await page.locator('[data-testid="toggle-sidebar-btn"]').click(); await page.wait_for_timeout(1000)
    T['re_expanded'] = (await tip_state())['visible']
    # mobile/narrow
    await page.set_viewport_size({"width": 768, "height": 1024}); await page.wait_for_timeout(800)
    T['tablet'] = await tip_state()
    await page.set_viewport_size({"width": 1920, "height": 1080}); await page.wait_for_timeout(500)
    # navigator en -> no switch
    await page.evaluate("sessionStorage.setItem('oc_navlang','en-US')"); await page.reload(); await page.wait_for_timeout(3000)
    T['nav_en'] = await tip_state()
    await page.evaluate("sessionStorage.setItem('oc_navlang','de-AT')"); await page.reload(); await page.wait_for_timeout(3000)
    T['nav_de'] = await tip_state()
    # switch
    await page.evaluate("sessionStorage.setItem('oc_navlang','uk-UA')"); await page.reload(); await page.wait_for_timeout(3000)
    await page.locator('[data-testid="language-tip-switch"]').click(); await page.wait_for_timeout(4000)
    T['after_switch'] = [await page.evaluate("[localStorage.getItem('obsidian_cinema_language'), localStorage.getItem('obsidian_cinema_language_tip_seen'), document.documentElement.lang]"), (await tip_state())['visible'],
                         (await page.locator('nav').first.inner_text())[:120].replace("\n", " | ")]
    # language chosen -> tip not shown even with key absent
    await page.evaluate("localStorage.removeItem('obsidian_cinema_language_tip_seen')"); await page.reload(); await page.wait_for_timeout(3000)
    T['chosen_no_tip'] = (await tip_state())['visible']
    await page.evaluate("localStorage.setItem('obsidian_cinema_language_tip_seen','1')")
    T['errors'] = ERRS
    return T
