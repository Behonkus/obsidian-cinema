# iter61: extra checks after tr()-identifier fix (exec'd after i18n_iter60_functional.py; uses its page/INIT/R)
async def run_extra():
    base = page.url.split('#')[0]
    X = {}
    # Actor filter + filmography dialog character names
    async def actor():
        await page.goto(base + '#/?person=Sigourney%20Weaver&role=actor'); await page.wait_for_timeout(2500)
        cards = await page.locator('[data-testid^="movie-card-"]').evaluate_all("els => els.map(e => e.dataset.testid)")
        await page.goto(base + '#/'); await page.wait_for_timeout(2000)
        await page.locator('[data-testid="movie-card-m1"]').click(); await page.wait_for_timeout(1000)
        # director button in detail -> filmography dialog
        d = page.locator('[data-testid=movie-detail-card] button', has_text="Ridley Scott").first
        dlg = None
        if await d.count():
            await d.click(); await page.wait_for_timeout(800)
            dlg = await page.locator('[data-testid="filmography-dialog"]').inner_text() if await page.locator('[data-testid="filmography-dialog"]').count() else None
            await esc()
        # actor in cast
        a = page.locator('[data-testid=movie-detail-card]').get_by_text("Sigourney Weaver").first
        adlg = None
        if await a.count():
            await a.click(); await page.wait_for_timeout(800)
            if await page.locator('[data-testid="filmography-dialog"]').count():
                adlg = await page.locator('[data-testid="filmography-dialog"]').inner_text()
            await esc()
        await esc(); await esc()
        return {"actor_cards": cards, "director_dialog": (dlg or '')[:300], "actor_dialog": (adlg or '')[:300]}
    try: X['actor'] = await actor()
    except Exception as e: X['actor'] = 'ERROR ' + str(e)[:200]; await esc()

    # Button variants / aria-pressed on library page
    async def variants():
        await page.goto(base + '#/'); await page.wait_for_timeout(2000)
        info = await page.evaluate("""() => {
          const out = {};
          for (const id of ['layout-grid-btn','layout-list-btn','genre-filter-btn']) {
            const el = document.querySelector('[data-testid='+id+']'); if (el) out[id] = el.className.slice(0,120);
          }
          out.aria = [...document.querySelectorAll('[aria-pressed]')].map(e=>e.getAttribute('aria-pressed')).filter((v,i,a)=>a.indexOf(v)===i);
          out.primaryBtns = [...document.querySelectorAll('main button')].filter(b=>/bg-primary/.test(b.className)).length;
          out.outlineBtns = [...document.querySelectorAll('main button')].filter(b=>/border-input|border bg-background/.test(b.className)).length;
          return out;
        }""")
        return info
    try: X['variants'] = await variants()
    except Exception as e: X['variants'] = 'ERROR ' + str(e)[:200]

    # Settings effects labels + glow label + density pills
    async def effects():
        await page.goto(base + '#/settings'); await page.wait_for_timeout(2500)
        card = page.locator('[data-testid="effects-setting-card"]')
        await card.scroll_into_view_if_needed()
        out = {"text": (await card.inner_text())[:900]}
        pills = {}
        for p in ['flip-mode-both','flip-mode-in','flip-mode-out','flip-mode-off','flip-style-flip','flip-style-zoom','flip-style-slide','flip-speed-quick','flip-speed-normal','flip-speed-slow','density-compact','density-comfortable']:
            l = page.locator(f'[data-testid="{p}"]')
            pills[p] = await l.inner_text() if await l.count() else None
        out['pills'] = pills
        # click density comfortable in settings and check storage
        await page.locator('[data-testid="density-comfortable"]').click(); await page.wait_for_timeout(300)
        out['density_store'] = await page.evaluate("localStorage.getItem('obsidian_cinema_card_density')")
        await page.locator('[data-testid="density-compact"]').click(); await page.wait_for_timeout(300)
        await page.screenshot(path=f'.screenshots/effects_{LANG}.jpg', quality=40, full_page=False)
        return out
    try: X['effects'] = await effects()
    except Exception as e: X['effects'] = 'ERROR ' + str(e)[:200]
    return X
