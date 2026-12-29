# v1.8.0 iter86: retest of iter85 i18n findings (themes, cast line, perf check, TV badge, tour eyebrow). exec'd inside browser_automation after i18n_fixes_iter85.py.
LANGS = ['en', 'de', 'es', 'fr', 'uk', 'pt', 'it', 'pl', 'nl', 'ru', 'zh', 'ja']

async def themes86(p):
    # labels/titles of Settings theme swatches + StatusBar picker titles
    st = await p.evaluate("""() => Array.from(document.querySelectorAll('[data-testid^=settings-theme-]')).map(e => [e.getAttribute('data-testid'), e.getAttribute('title'), e.innerText.trim()])""")
    sb = await p.evaluate("""() => Array.from(document.querySelectorAll('[data-testid=statusbar-theme-picker] [title], [data-testid=statusbar-theme-picker][title]')).map(e => e.getAttribute('title'))""")
    return st, sb

async def cast86(p):
    return await p.evaluate("""() => { const h = Array.from(document.querySelectorAll('h2')).find(x => x.parentElement && x.parentElement.querySelector('svg.text-blue-400')); return h ? h.parentElement.innerText : 'NOCAST'; }""")

async def perf86(p):
    out = {}
    btn = p.locator('[data-testid=perf-run-btn]').first
    try:
        await btn.scroll_into_view_if_needed(timeout=4000)
        await btn.click(force=True)
        await p.wait_for_timeout(150)
        out['busy'] = (await btn.inner_text()).strip()
        await p.wait_for_selector('[data-testid=perf-summary]', timeout=15000)
        for k in ['perf-load', 'perf-search', 'perf-sort', 'perf-scroll', 'perf-summary']:
            out[k] = (await p.locator('[data-testid=%s]' % k).first.inner_text()).replace('\n', ' | ')
    except Exception as e:
        out['err'] = str(e)[:150]
    return out

async def sb86(p):
    # open StatusBar quick theme picker and read hover titles
    try:
        await p.locator('[data-testid=statusbar-theme-toggle]').first.click(force=True)
        await p.wait_for_selector('[data-testid=statusbar-theme-picker]', timeout=3000)
        return await p.evaluate("""() => Array.from(document.querySelectorAll('[data-testid=statusbar-theme-picker] [title]')).map(e => e.getAttribute('title'))""")
    except Exception as e:
        return ['ERR ' + str(e)[:100]]

async def badge86(p):
    try:
        await p.locator('[data-testid=movie-card-m2]').first.click(force=True)
        await p.wait_for_selector('[data-testid=movie-series-badge]', timeout=5000)
        return await p.locator('[data-testid=movie-series-badge]').first.inner_text()
    except Exception as e:
        return 'ERR ' + str(e)[:100]

async def tour86(p):
    try:
        await p.evaluate("() => window.dispatchEvent(new Event('obsidian-open-tour'))")
        await p.wait_for_selector('[data-testid=tour-version]', timeout=5000)
        return await p.locator('[data-testid=tour-version]').first.inner_text()
    except Exception as e:
        return 'ERR ' + str(e)[:100]
