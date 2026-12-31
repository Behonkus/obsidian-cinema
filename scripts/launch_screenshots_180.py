# 1.8.0 launch promo images (run inside the screenshot tool with `page`)
import sys, json, importlib
sys.path.insert(0, '/app/scripts')
sys.path.insert(0, '/app/tests')
import launch_screenshots as L
importlib.reload(L)

PROMO = "/app/frontend/public/promo/"


async def run(page):
    browser = page.context.browser
    done = []
    try:
        # 1) Library in German with the language picker open
        ctx, p = await L.ctx_for(browser)
        await ctx.add_init_script("localStorage.setItem('obsidian_cinema_language', 'de'); localStorage.setItem('obsidian_cinema_language_tip_seen', '1'); localStorage.setItem('obsidian_cinema_last_seen_version', '1.8.0');")
        await p.goto(L.URL); await L.settle(p, 5000)
        await p.click("[data-testid=language-picker-btn]"); await p.wait_for_timeout(700)
        await p.screenshot(path=PROMO + "languages.jpg", type="jpeg", quality=82); done.append("languages")
        await ctx.close()
        # 2) Tools menu with the maintenance tools and a missing-files count
        ctx, p = await L.ctx_for(browser)
        ids = [m['id'] for m in L.LIB[:3]]
        await ctx.add_init_script("localStorage.setItem('obsidian_cinema_last_seen_version', '1.8.0'); localStorage.setItem('obsidian_cinema_language_tip_seen', '1'); sessionStorage.setItem('oc_missing_files_ids', %s);" % json.dumps(json.dumps(ids)))
        await p.goto(L.URL); await L.settle(p, 5000)
        await p.click("[data-testid=library-tools-btn]"); await p.wait_for_timeout(700)
        await p.screenshot(path=PROMO + "library-care.jpg", type="jpeg", quality=82); done.append("library-care")
        await ctx.close()
    except Exception as e:
        done.append("ERR " + str(e)[:300])
    return done
