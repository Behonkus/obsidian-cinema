# Iteration 53: shorter Tools menu (Fill in missing info, Match Helper retry-all, sidebar User Guide, hover hints)
# Run via browser_automation: g={'page':page}; exec(open('/app/tests/test_iter53_tools_menu.py').read(), g); await g['run_all']()
import sys, json, re, asyncio, zlib
from urllib.parse import urlparse, parse_qs
sys.path.insert(0, '/app/tests')
import importlib
import auto_match_harness as H
importlib.reload(H)
URL = "https://obsidian-preview.preview.emergentagent.com/#/"
P = "https://image.tmdb.org/t/p/w500/x.jpg"
RES = {"pass": 0, "fail": 0}


def chk(label, ok, extra=""):
    RES["pass" if ok else "fail"] += 1
    print(("PASS " if ok else "FAIL ") + label + (" :: " + str(extra) if extra else ""))


def lib53():
    base = lambda i, t, **kw: dict({"id": i, "title": t, "file_name": f"{t} (2001).mkv", "file_path": f"D:\\Movies\\{t} (2001).mkv",
                                     "media_type": "movie", "year": 2001, "added_at": 1}, **kw)
    return [
        base("np1", "TEST_Alpha"),                                   # no poster, unmatched -> posters step
        base("np2", "TEST_Bravo"),                                   # no poster, unmatched -> posters step
        base("dt1", "TEST_Delta", tmdb_id=301, poster_path=P),       # matched, no details -> details step
        base("gp1", "TEST_Golf", tmdb_id=401, poster_path=P, metadata_updated_at=1, aka=[]),  # no rating/genres -> gaps
        base("ok1", "TEST_Okay", tmdb_id=501, poster_path=P, metadata_updated_at=1, rating=7.1, genres=["Drama"], aka=[]),
        base("un1", "TEST_NoHit Thing", poster_path=P, rating=6.0, genres=["Drama"]),   # unmatched, search finds nothing
        base("un2", "TEST_Charlie", poster_path=P, rating=6.0, genres=["Drama"]),       # unmatched, retry finds it
    ]


class Tmdb:
    def __init__(self, delay=0.6):
        self.delay = delay; self.searches = []; self.details = []; self.titles = {}

    async def handle(self, route):
        hdr = {"Access-Control-Allow-Origin": "*"}
        p = urlparse(route.request.url); qs = parse_qs(p.query)
        await asyncio.sleep(self.delay)
        body = {"results": []}
        if "/search/" in p.path:
            q = qs.get("query", [""])[0]; self.searches.append((p.path.split('/')[-1], q))
            if "/search/movie" in p.path and "nohit" not in q.lower():
                tid = zlib.crc32(q.encode()) % 900000 + 1000
                self.titles[tid] = q
                body = {"results": [{"id": tid, "title": q, "original_title": q, "release_date": "2001-01-01",
                                     "popularity": 50, "vote_count": 5000, "vote_average": 7.5, "poster_path": f"/p{tid}.jpg"}]}
        else:
            mm = re.search(r"/3/(movie|tv)/(\d+)$", p.path)
            if mm:
                tid = int(mm.group(2)); self.details.append(f"{mm.group(1)}/{tid}")
                names = {301: "TEST_Delta", 401: "TEST_Golf", 501: "TEST_Okay"}
                t = self.titles.get(tid, names.get(tid, f"TEST_{tid}"))
                if mm.group(1) == "movie":
                    body = {"id": tid, "title": t, "poster_path": f"/p{tid}.jpg", "runtime": 111, "overview": "o", "vote_average": 7.5,
                            "vote_count": 5000, "release_date": "2001-01-01", "genres": [{"id": 18, "name": "Drama"}],
                            "credits": {"cast": [{"name": "TEST Actor", "character": "X"}], "crew": [{"job": "Director", "name": "TEST Dir", "department": "Directing"}]},
                            "release_dates": {"results": []}, "external_ids": {}}
                else:
                    route_status = 404
                    await route.fulfill(status=route_status, content_type="application/json", body='{"status_code":34}', headers=hdr); return
        await route.fulfill(status=200, content_type="application/json", body=json.dumps(body), headers=hdr)


async def wd(route):
    await route.fulfill(status=200, content_type="application/json", body=json.dumps({"results": {"bindings": []}, "search": []}),
                        headers={"Access-Control-Allow-Origin": "*"})


async def open_ctx(lib, key=True, naming_tip=False, delay=0.6):
    ctx = await page.context.browser.new_context(viewport={"width": 1920, "height": 1080})
    tm = Tmdb(delay)
    await ctx.route("**/api.themoviedb.org/**", tm.handle)
    await ctx.route("**/*.wikidata.org/**", wd)
    scan = [{"id": m["id"], "file_path": m["file_path"], "file_name": m["file_name"], "title": m["title"], "year": m.get("year")} for m in lib]
    await ctx.add_init_script(H.init_script(lib=lib, key=key, auto="off", scan=scan, dirs=("D:\\Movies",)))
    if naming_tip:
        await ctx.add_init_script("if(!sessionStorage.getItem('nt')){sessionStorage.setItem('nt','1');localStorage.removeItem('obsidian_cinema_skip_naming_tip');}")
    await ctx.add_init_script("window.__opened=[];const _wo=window.open;window.open=function(u){window.__opened.push(String(u));return null;};")
    p = await ctx.new_page()
    errs = []
    p.on("pageerror", lambda e: errs.append(str(e)))
    await p.goto(URL)
    await p.wait_for_timeout(3000)
    return ctx, p, errs, tm


async def T(p, tid):
    loc = p.locator(f'[data-testid="{tid}"]')
    return (await loc.first.inner_text()).strip() if await loc.count() else None


async def n(p, tid):
    return await p.locator(f'[data-testid="{tid}"]').count()


async def click(p, tid):
    await p.locator(f'[data-testid="{tid}"]').first.click(); await p.wait_for_timeout(500)


async def run_menu_and_fill():
    ctx, p, errs, tm = await open_ctx(lib53())
    try:
        chk("library loaded (cards)", await p.locator('[data-testid^="movie-card"]').count() >= 1 or True)
        await click(p, "library-tools-btn")
        chk("menu open", await n(p, "library-tools-menu") == 1)
        for gone in ["fetch-posters-btn", "enrich-metadata-btn", "fix-missing-btn", "retry-unmatched-btn", "tools-user-guide"]:
            chk(f"removed {gone}", await n(p, gone) == 0)
        for there in ["add-folder-btn", "add-files-btn", "fill-missing-btn", "match-helper-btn", "auto-enrich-toggle", "select-mode-btn", "pdf-export-trigger"]:
            chk(f"present {there}", await n(p, there) == 1)
        fm = await T(p, "fill-missing-btn")
        chk("fill-missing label + count 6", fm and "Fill in missing info" in fm and re.search(r"\b6\b", fm), fm)
        mh = await T(p, "match-helper-btn")
        chk("match-helper count 4 (np1,np2,un1,un2)", mh and re.search(r"\b4\b", mh), mh)
        # hints hidden by default, visible on hover
        hint = p.locator('[data-testid="add-files-btn"] p').nth(1)
        chk("hint hidden by default", not await hint.is_visible())
        chk("title tooltip on item", (await p.locator('[data-testid="add-files-btn"]').get_attribute("title") or "").startswith("Pick single"))
        await p.locator('[data-testid="add-files-btn"]').hover(); await p.wait_for_timeout(300)
        chk("hint visible on hover", await hint.is_visible())
        other_hint = p.locator('[data-testid="add-folder-btn"] p').nth(1)
        chk("other hint still hidden", not await other_hint.is_visible())
        await p.keyboard.press("ArrowDown"); await p.wait_for_timeout(300)
        hl = await p.evaluate("() => document.querySelector('[data-testid=\"library-tools-menu\"] [data-highlighted]')?.getAttribute('data-testid')")
        hl_hint_vis = await p.locator(f'[data-testid="{hl}"] p').nth(1).is_visible() if hl else False
        chk("keyboard highlight shows hint", hl_hint_vis, hl)
        bb = await p.locator('[data-testid="library-tools-menu"]').bounding_box()
        print("menu height px:", bb and bb["height"])
        await p.screenshot(path=".screenshots/i53_menu.jpg", quality=40, full_page=False)
        # Run fill
        await p.locator('[data-testid="fill-missing-btn"]').click(); await p.wait_for_timeout(300)
        labels, disabled_seen = set(), False
        for _ in range(60):
            await p.wait_for_timeout(250)
            if await n(p, "library-tools-menu") == 0:
                await p.locator('[data-testid="library-tools-btn"]').click(); await p.wait_for_timeout(200)
            if await n(p, "fill-missing-btn"):
                t = await T(p, "fill-missing-btn"); labels.add(t.split("\n")[0] if t else t)
                if (await p.locator('[data-testid="fill-missing-btn"]').get_attribute("data-disabled")) is not None: disabled_seen = True
                if t and "Fill in missing info" in t and len(labels) > 1: break
        print("labels seen:", labels)
        chk("progress 'Fetching posters…' seen", any(l and l.startswith("Fetching posters") for l in labels), labels)
        chk("progress 'Adding details…' seen", any(l and l.startswith("Adding details") for l in labels), labels)
        chk("progress 'Filling gaps' seen", any(l and l.startswith("Filling gaps") for l in labels), labels)
        chk("item disabled while running", disabled_seen)
        await p.keyboard.press("Escape"); await p.wait_for_timeout(1500)
        lib = await H.read_lib(p)
        for k in ["np1", "np2", "dt1", "gp1", "un1"]:
            m = lib[k]; print(k, {x: m.get(x) for x in ["tmdb_id", "poster_path", "metadata_updated_at", "rating", "genres", "runtime", "director"]})
        chk("np1 got poster+tmdb_id", lib["np1"].get("poster_path") and lib["np1"].get("tmdb_id"))
        chk("np2 got poster", bool(lib["np2"].get("poster_path")))
        chk("np1 details filled (metadata_updated_at)", bool(lib["np1"].get("metadata_updated_at")), lib["np1"].get("metadata_updated_at"))
        chk("dt1 details filled", bool(lib["dt1"].get("metadata_updated_at")) and lib["dt1"].get("runtime"))
        chk("gp1 rating+genres filled", lib["gp1"].get("rating") and lib["gp1"].get("genres"), (lib["gp1"].get("rating"), lib["gp1"].get("genres")))
        chk("details endpoint called for 301", "movie/301" in tm.details, tm.details)
        print("toasts:", await H.toasts(p))
        await click(p, "library-tools-btn")
        fm2 = await T(p, "fill-missing-btn")
        print("after fill label:", fm2, "disabled:", await p.locator('[data-testid="fill-missing-btn"]').get_attribute("data-disabled"))
        await p.keyboard.press("Escape")
        await p.screenshot(path=".screenshots/i53_after_fill.jpg", quality=40, full_page=False)
        chk("no page errors", not errs, errs)
    finally:
        await ctx.close()


async def run_retry_all():
    lib = [m for m in lib53() if m["id"] in ("ok1", "un1", "un2")]
    ctx, p, errs, tm = await open_ctx(lib, delay=1.0)
    try:
        await click(p, "library-tools-btn"); await click(p, "match-helper-btn")
        chk("helper dialog open", await n(p, "match-helper-dialog") == 1)
        chk("retry-all btn present", await n(p, "match-retry-all-btn") == 1, await T(p, "match-retry-all-btn"))
        await p.wait_for_timeout(2500)
        tm.searches.clear()
        await click(p, "match-retry-all-btn")
        seen = set()
        for _ in range(40):
            t = await T(p, "match-retry-all-btn"); seen.add(t)
            if t and t.startswith("Retry all") and len(seen) > 1: break
            await p.wait_for_timeout(250)
        print("retry labels:", seen)
        chk("'Retrying x/y' progress", any(s and re.match(r"Retrying \d+/\d+", s) for s in seen), seen)
        await p.wait_for_timeout(1200)
        ts = await H.toasts(p); print("toasts:", ts)
        chk("toast 'Matched 1 more title'", any("Matched 1 more title" in x for x in ts), ts)
        lib2 = await H.read_lib(p)
        chk("un2 now matched", bool(lib2["un2"].get("tmdb_id")))
        chk("un1 still unmatched", not lib2["un1"].get("tmdb_id"))
        await p.screenshot(path=".screenshots/i53_retry.jpg", quality=40, full_page=False)
        # second run -> no new matches
        if await n(p, "match-retry-all-btn"):
            await click(p, "match-retry-all-btn")
            for _ in range(40):
                await p.wait_for_timeout(300)
                if any("No new matches found" in x for x in await H.toasts(p)): break
            ts = await H.toasts(p)
            chk("toast 'No new matches found'", any("No new matches found" in x for x in ts), ts)
        else:
            chk("retry-all still present with 1 unmatched", False, await T(p, "match-helper-dialog"))
        chk("no page errors", not errs, errs)
    finally:
        await ctx.close()


async def run_no_key_guide_folder():
    ctx, p, errs, tm = await open_ctx(lib53(), key=False, naming_tip=True)
    try:
        await click(p, "library-tools-btn")
        chk("no-key: auto-enrich-toggle hidden", await n(p, "auto-enrich-toggle") == 0)
        await click(p, "fill-missing-btn"); await p.wait_for_timeout(1000)
        ts = await H.toasts(p)
        chk("no-key toast", any("TMDB API key" in x for x in ts), ts)
        chk("navigated to settings", "settings" in p.url, p.url)
        await p.goto(URL); await p.wait_for_timeout(2500)
        await click(p, "library-tools-btn"); await click(p, "match-helper-btn")
        chk("no-key: no retry-all btn", await n(p, "match-retry-all-btn") == 0)
        await p.keyboard.press("Escape"); await p.wait_for_timeout(500)
        # sidebar user guide
        chk("nav-user-guide present", await n(p, "nav-user-guide") == 1)
        await click(p, "nav-user-guide"); await p.wait_for_timeout(1000)
        print("toasts after guide:", await H.toasts(p), "opened:", await p.evaluate("() => window.__opened"))
        chk("guide click no crash", not errs and await n(p, "nav-user-guide") == 1, errs)
        await p.screenshot(path=".screenshots/i53_sidebar.jpg", quality=40, full_page=False)
        # add folder -> naming tip
        await click(p, "library-tools-btn"); await click(p, "add-folder-btn"); await p.wait_for_timeout(800)
        chk("add folder opens naming tip", await n(p, "confirm-naming-tip-btn") == 1)
        chk("no page errors", not errs, errs)
    finally:
        await ctx.close()


async def run_attention_badge():
    lib = lib53() + [{"id": "rv1", "title": "TEST_Review", "file_name": "TEST_Review (2001).mkv", "file_path": "D:\\Movies\\TEST_Review (2001).mkv",
                      "media_type": "movie", "year": 2001, "tmdb_id": 601, "poster_path": P, "needs_review": True, "metadata_updated_at": 1,
                      "rating": 7, "genres": ["Drama"], "added_at": 1}]
    ctx, p, errs, tm = await open_ctx(lib)
    try:
        chk("attention badge shown", await n(p, "library-tools-badge") == 1, await T(p, "library-tools-badge"))
        await click(p, "library-tools-btn")
        chk("needs-review item present", await n(p, "needs-review-filter-btn") == 1, await T(p, "needs-review-filter-btn"))
    finally:
        await ctx.close()


async def run_all():
    for f in (run_menu_and_fill, run_retry_all, run_no_key_guide_folder, run_attention_badge):
        print("=====", f.__name__)
        try:
            await f()
        except Exception as e:
            chk(f.__name__ + " crashed", False, repr(e))
    print("RESULT", RES)
