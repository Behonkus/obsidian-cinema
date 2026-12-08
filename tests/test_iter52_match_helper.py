# Iteration 52: Match Helper (reasons, candidate pick list, table view, custom entries, quick filters)
# Run via browser_automation: g={'page':page}; exec(open('/app/tests/test_iter52_match_helper.py').read(), g); await g['run_all']()
import sys, json, re, asyncio
from urllib.parse import urlparse, parse_qs
sys.path.insert(0, '/app/tests')
import importlib
import auto_match_harness as H
importlib.reload(H)
URL = "https://obsidian-preview.preview.emergentagent.com/#/"
P = "https://image.tmdb.org/t/p/w500/x.jpg"
RES = {"pass": 0, "fail": 0}
PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5f3b1d70000000049454e44ae426082")


def chk(label, ok, extra=""):
    RES["pass" if ok else "fail"] += 1
    print(("PASS " if ok else "FAIL ") + label + (" :: " + str(extra) if extra else ""))


def lib52():
    u = lambda i, t, fn: {"id": i, "title": t, "file_name": fn, "file_path": "D:\\Movies\\" + fn, "media_type": "movie", "added_at": 1}
    m = lambda i, t, tid: {"id": i, "title": t, "file_name": f"{t} (2001).mkv", "file_path": f"D:\\Movies\\{t} (2001).mkv", "tmdb_id": tid,
                           "media_type": "movie", "poster_path": P, "year": 2001, "metadata_updated_at": 1, "aka": [], "added_at": 1, "genres": ["Drama"]}
    return [
        m("m1", "TEST_Alpha", 501), m("m2", "TEST_Bravo", 502),
        u("u1", "TheDarkKnight", "TheDarkKnight.mkv"),
        u("u2", "Some Show", "Some Show S01E02.mkv"),
        dict(u("u3", "Grandma Birthday", "Grandma Birthday 2004.mp4"), year=2004),
        u("u4", "Ocean's Eleven", "Ocean's Eleven.mkv"),
    ]


class Tmdb:
    def __init__(self):
        self.searches = []; self.details = []

    async def handle(self, route):
        hdr = {"Access-Control-Allow-Origin": "*"}
        p = urlparse(route.request.url); qs = parse_qs(p.query)
        q = qs.get("query", [""])[0]
        body = {"results": []}
        if "/search/movie" in p.path:
            self.searches.append(("movie", q, qs.get("primary_release_year", [None])[0]))
            ql = q.lower().replace(" ", "")
            if "darkknight" in ql:
                body = {"results": [{"id": 155, "title": "The Dark Knight", "original_title": "The Dark Knight", "release_date": "2008-07-16", "poster_path": "/dk.jpg", "overview": "Batman", "popularity": 90, "vote_count": 30000, "vote_average": 8.5},
                                    {"id": 49026, "title": "The Dark Knight Rises", "original_title": "The Dark Knight Rises", "release_date": "2012-07-16", "poster_path": "/dkr.jpg", "popularity": 60, "vote_count": 20000}]}
            elif "ocean" in ql:
                body = {"results": [{"id": 161, "title": "Ocean's Eleven", "original_title": "Ocean's Eleven", "release_date": "2001-12-07", "poster_path": "/oe.jpg", "popularity": 50, "vote_count": 10000}]}
            elif "zzcustom" in ql:
                body = {"results": [{"id": 4242, "title": "Zzcustom Result", "release_date": "1999-01-01", "popularity": 5, "vote_count": 10}]}
        elif "/search/tv" in p.path:
            self.searches.append(("tv", q, None))
            if "some show" in q.lower():
                body = {"results": [{"id": 777, "name": "Some Show", "original_name": "Some Show", "first_air_date": "2015-01-01", "poster_path": "/ss.jpg", "popularity": 20, "vote_count": 500}]}
        else:
            mm = re.search(r"/3/(movie|tv)/(\d+)$", p.path)
            if mm:
                tid = int(mm.group(2)); self.details.append(f"{mm.group(1)}/{tid}")
                names = {155: "The Dark Knight", 49026: "The Dark Knight Rises", 161: "Ocean's Eleven", 4242: "Zzcustom Result"}
                if mm.group(1) == "movie":
                    body = {"id": tid, "title": names.get(tid, f"TEST_{tid}"), "poster_path": f"/p{tid}.jpg", "runtime": 152, "overview": "o", "vote_average": 8.5,
                            "vote_count": 30000, "release_date": "2008-07-16", "genres": [{"id": 1, "name": "Action"}], "credits": {"cast": [{"name": "Christian Bale"}], "crew": [{"job": "Director", "name": "Chris Nolan", "department": "Directing"}]},
                            "release_dates": {"results": []}, "external_ids": {}}
                else:
                    body = {"id": tid, "name": "Some Show", "poster_path": "/ss.jpg", "episode_run_time": [45], "first_air_date": "2015-01-01", "number_of_seasons": 1,
                            "number_of_episodes": 10, "genres": [], "created_by": [], "credits": {"cast": []}, "content_ratings": {"results": []}, "external_ids": {}}
        await route.fulfill(status=200, content_type="application/json", body=json.dumps(body), headers=hdr)


async def open_ctx(lib, key=True):
    ctx = await page.context.browser.new_context(viewport={"width": 1920, "height": 1080})
    tm = Tmdb()
    await ctx.route("**/api.themoviedb.org/**", tm.handle)
    scan = [{"id": m["id"], "file_path": m["file_path"], "file_name": m["file_name"], "title": m["title"], "year": m.get("year")} for m in lib]
    await ctx.add_init_script(H.init_script(lib=lib, key=key, auto="off", scan=scan, dirs=("D:\\Movies",)))
    await ctx.add_init_script("window.electronAPI && (window.electronAPI.openFileDialog = () => Promise.resolve(null));")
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


async def open_helper(p):
    await click(p, "library-tools-btn")
    txt = await T(p, "match-helper-btn")
    await click(p, "match-helper-btn")
    return txt


async def run_cards():
    ctx, p, errs, tm = await open_ctx(lib52())
    try:
        await click(p, "library-tools-btn")
        chk("match-helper-btn count 4", "4" in (await T(p, "match-helper-btn") or ""), await T(p, "match-helper-btn"))
        chk("retry-unmatched count 4", "4" in (await T(p, "retry-unmatched-btn") or ""), await T(p, "retry-unmatched-btn"))
        await click(p, "match-helper-btn")
        chk("dialog open", await n(p, "match-helper-dialog") == 1)
        chk("tab counts", (await T(p, "match-tab-cards")).endswith("4") and (await T(p, "match-tab-table")).endswith("4") and (await T(p, "match-tab-custom")).endswith("0"),
            [await T(p, "match-tab-cards"), await T(p, "match-tab-table"), await T(p, "match-tab-custom")])
        chk("position 1 of 4", await T(p, "match-position") == "1 of 4", await T(p, "match-position"))
        chk("title TheDarkKnight", await T(p, "match-title") == "TheDarkKnight", await T(p, "match-title"))
        chk("reason joined+year", await n(p, "match-reason-joined") == 1 and await n(p, "match-reason-year") == 1)
        await p.wait_for_timeout(2500)
        chk("candidates shown", await n(p, "match-candidates") == 1, await T(p, "match-no-candidates"))
        c0 = await T(p, "match-candidate-0")
        chk("candidate 0 label", c0 and any(l in c0 for l in ("Very likely", "Possible", "Long shot")), c0)
        chk("candidate 0 is Dark Knight", c0 and "The Dark Knight" in c0, c0)
        await p.screenshot(path=".screenshots/i52_card.jpg", quality=40, full_page=False)
        # prev disabled at 1
        chk("prev disabled at 1", await p.locator('[data-testid="match-prev-btn"]').is_disabled())
        # skip -> 2
        await click(p, "match-skip-btn"); await p.wait_for_timeout(1500)
        chk("skip -> 2 of 4", await T(p, "match-position") == "2 of 4", await T(p, "match-position"))
        chk("episode reason", await n(p, "match-reason-episode") == 1)
        c0 = await T(p, "match-candidate-0")
        chk("tv candidate shown", c0 and "Some Show" in c0, c0)
        await click(p, "match-skip-btn"); await p.wait_for_timeout(1500)
        chk("3 of 4 grandma", await T(p, "match-position") == "3 of 4" and "Grandma" in (await T(p, "match-title") or ""))
        chk("unknown reason", await n(p, "match-reason-unknown") == 1)
        chk("no candidates for grandma", await n(p, "match-no-candidates") == 1)
        # custom search
        await p.fill('[data-testid="match-query-input"]', "zzcustom")
        await p.fill('[data-testid="match-year-input"]', "19ab99")
        chk("year input digits only", await p.input_value('[data-testid="match-year-input"]') == "1999")
        await click(p, "match-search-btn"); await p.wait_for_timeout(2000)
        chk("custom search used query", any(s[1] == "zzcustom" for s in tm.searches) and any(s[2] == "1999" for s in tm.searches))
        chk("custom search result", "Zzcustom" in (await T(p, "match-candidate-0") or ""))
        await click(p, "match-prev-btn"); await p.wait_for_timeout(500)
        chk("prev -> 2 of 4", await T(p, "match-position") == "2 of 4")
        await click(p, "match-prev-btn"); await p.wait_for_timeout(800)
        chk("cached candidates on revisit", await n(p, "match-candidate-0") == 1)
        # pick dark knight
        await click(p, "match-candidate-0"); await p.wait_for_timeout(2000)
        ts = await H.toasts(p)
        chk("toast Matched to", any("Matched to" in t for t in ts), ts)
        chk("after pick 1 of 3 = Some Show", await T(p, "match-position") == "1 of 3" and await T(p, "match-title") == "Some Show",
            [await T(p, "match-position"), await T(p, "match-title")])
        lib = await H.read_lib(p)
        chk("u1 persisted tmdb_id 155", lib["u1"].get("tmdb_id") == 155 and lib["u1"].get("match_method") == "manual", {k: lib["u1"].get(k) for k in ("tmdb_id", "title", "match_method")})
        chk("details endpoint called", "movie/155" in tm.details, tm.details)
        # skip to Ocean's (3 of 3) and pick
        await click(p, "match-skip-btn"); await click(p, "match-skip-btn"); await p.wait_for_timeout(2000)
        chk("3 of 3 ocean", "Ocean" in (await T(p, "match-title") or ""), await T(p, "match-title"))
        c0 = await T(p, "match-candidate-0")
        chk("ocean very likely", c0 and "Ocean" in c0, c0)
        await click(p, "match-candidate-0"); await p.wait_for_timeout(2000)
        chk("after last pick wraps to valid card", (await T(p, "match-position") or "").endswith("of 2"), await T(p, "match-position"))
        chk("no page errors", not errs, errs)
    finally:
        await ctx.close()


async def run_table_custom():
    ctx, p, errs, tm = await open_ctx(lib52())
    try:
        await open_helper(p)
        await click(p, "match-tab-table")
        chk("table shown", await n(p, "match-table") == 1)
        chk("4 rows", all([await n(p, f"match-row-{i}") == 1 for i in ("u1", "u2", "u3", "u4")]))
        r = await T(p, "match-row-u2")
        chk("row u2 reason episode", r and "TV episode" in r, r)
        await p.fill('[data-testid="match-table-filter"]', "ocean")
        await p.wait_for_timeout(300)
        chk("filter -> only u4", await n(p, "match-row-u4") == 1 and await n(p, "match-row-u1") == 0)
        await click(p, "match-row-find-u4"); await p.wait_for_timeout(800)
        chk("find -> card 4 of 4", await T(p, "match-position") == "4 of 4", await T(p, "match-position"))
        await click(p, "match-tab-table")
        chk("filter reset on tab revisit (u1 visible)", await n(p, "match-row-u1") == 1)
        await click(p, "match-row-custom-u3")
        chk("custom dialog open", await n(p, "custom-entry-dialog") == 1)
        src1 = await p.get_attribute('[data-testid="custom-poster-preview"]', "src")
        chk("auto poster jpeg", src1 and src1.startswith("data:image/jpeg"))
        chk("prefilled title/year", await p.input_value('[data-testid="custom-title-input"]') == "Grandma Birthday" and await p.input_value('[data-testid="custom-year-input"]') == "2004")
        await p.fill('[data-testid="custom-title-input"]', "TEST_Grandma 80th")
        await p.wait_for_timeout(300)
        src2 = await p.get_attribute('[data-testid="custom-poster-preview"]', "src")
        chk("auto poster updates with title", src2 != src1)
        await p.fill('[data-testid="custom-runtime-input"]', "95m")
        chk("runtime digits", await p.input_value('[data-testid="custom-runtime-input"]') == "95")
        await p.fill('[data-testid="custom-genres-input"]', "Family, Home Video")
        await p.fill('[data-testid="custom-cast-input"]', "Grandma, Uncle Joe")
        await p.fill('[data-testid="custom-synopsis-input"]', "TEST synopsis")
        async with p.expect_file_chooser(timeout=3000) as fc:
            await click(p, "custom-upload-poster-btn")
        chooser = await fc.value
        await chooser.set_files({"name": "p.png", "mimeType": "image/png", "buffer": PNG})
        await p.wait_for_timeout(600)
        src3 = await p.get_attribute('[data-testid="custom-poster-preview"]', "src")
        chk("upload -> png preview", src3 and src3.startswith("data:image/png"), (src3 or "")[:30])
        chk("auto-poster btn visible", await n(p, "custom-auto-poster-btn") == 1)
        await click(p, "custom-auto-poster-btn")
        src4 = await p.get_attribute('[data-testid="custom-poster-preview"]', "src")
        chk("revert to auto jpeg", src4 and src4.startswith("data:image/jpeg"))
        # upload again and save with uploaded poster
        await p.set_input_files('[data-testid="custom-poster-file-input"]', files=[{"name": "p.png", "mimeType": "image/png", "buffer": PNG}])
        await p.wait_for_timeout(600)
        await p.screenshot(path=".screenshots/i52_custom.jpg", quality=40, full_page=False)
        await click(p, "custom-save-btn"); await p.wait_for_timeout(1500)
        ts = await H.toasts(p)
        chk("toast Saved custom entry", any("Saved custom entry" in t for t in ts), ts)
        chk("custom dialog closed", await n(p, "custom-entry-dialog") == 0)
        chk("helper still open", await n(p, "match-helper-dialog") == 1)
        chk("u3 left table", await n(p, "match-row-u3") == 0)
        chk("tab counts 3/1", (await T(p, "match-tab-table")).endswith("3") and (await T(p, "match-tab-custom")).endswith("1"))
        lib = await H.read_lib(p)
        e = lib["u3"]
        chk("persist custom fields", e.get("custom_entry") is True and e.get("title") == "TEST_Grandma 80th" and e.get("year") == 2004 and e.get("genres") == ["Family", "Home Video"]
            and e.get("cast") == [{"name": "Grandma"}, {"name": "Uncle Joe"}] and e.get("runtime") == 95 and e.get("overview") == "TEST synopsis" and str(e.get("poster_path", "")).startswith("data:image/png"),
            {k: (str(e.get(k))[:40]) for k in ("custom_entry", "title", "year", "genres", "cast", "runtime", "overview", "poster_path", "auto_poster")})
        await click(p, "match-tab-custom")
        chk("custom-item-u3", await n(p, "custom-item-u3") == 1)
        await click(p, "custom-item-u3")
        chk("reopen with saved values", await p.input_value('[data-testid="custom-title-input"]') == "TEST_Grandma 80th" and await p.input_value('[data-testid="custom-cast-input"]') == "Grandma, Uncle Joe"
            and await p.input_value('[data-testid="custom-runtime-input"]') == "95")
        src5 = await p.get_attribute('[data-testid="custom-poster-preview"]', "src")
        chk("reopen keeps uploaded poster", src5 and src5.startswith("data:image/png"))
        await click(p, "custom-cancel-btn")
        # make custom from card view (auto poster)
        await click(p, "match-tab-cards"); await p.wait_for_timeout(1500)
        title = await T(p, "match-title")
        await click(p, "match-make-custom-btn")
        await click(p, "custom-save-btn"); await p.wait_for_timeout(1500)
        chk("card custom saved, count 2", (await T(p, "match-tab-custom")).endswith("2") and (await T(p, "match-tab-cards")).endswith("2"), [title, await T(p, "match-tab-custom")])
        lib = await H.read_lib(p)
        autos = [m for m in lib.values() if m.get("custom_entry") and m["id"] != "u3"]
        chk("auto poster saved as jpeg", autos and str(autos[0].get("poster_path", "")).startswith("data:image/jpeg") and autos[0].get("auto_poster") is True)
        # close and check sidebar filters
        await p.keyboard.press("Escape"); await p.wait_for_timeout(600)
        chk("qf-no-match count 2", "2" in (await T(p, "qf-no-match") or ""), await T(p, "qf-no-match"))
        chk("qf-custom exists count 2", "2" in (await T(p, "qf-custom") or ""), await T(p, "qf-custom"))
        await click(p, "qf-custom"); await p.wait_for_timeout(800)
        body = await p.locator("main").inner_text()
        chk("qf-custom shows custom only", "TEST_Grandma 80th" in body and "TEST_Alpha" not in body)
        chk("open-match-helper-chip shown", await n(p, "open-match-helper-chip") == 1)
        await p.screenshot(path=".screenshots/i52_qfcustom.jpg", quality=40, full_page=False)
        await click(p, "qf-no-match"); await p.wait_for_timeout(800)
        body = await p.locator("main").inner_text()
        chk("qf-no-match excludes custom", "TEST_Grandma 80th" not in body and "TEST_Alpha" not in body, body[:300])
        chk("chip on no-match", await n(p, "open-match-helper-chip") == 1)
        await click(p, "open-match-helper-chip")
        chk("chip opens dialog", await n(p, "match-helper-dialog") == 1)
        await p.keyboard.press("Escape"); await p.wait_for_timeout(500)
        await click(p, "library-tools-btn")
        chk("tools counts: helper 4, retry 2", "4" in (await T(p, "match-helper-btn") or "") and "2" in (await T(p, "retry-unmatched-btn") or ""),
            [await T(p, "match-helper-btn"), await T(p, "retry-unmatched-btn")])
        # reload persistence
        await p.keyboard.press("Escape")
        await p.reload(); await p.wait_for_timeout(3000)
        chk("after reload qf-custom 2", "2" in (await T(p, "qf-custom") or ""), await T(p, "qf-custom"))
        chk("no page errors", not errs, errs)
    finally:
        await ctx.close()


async def run_nokey():
    ctx, p, errs, tm = await open_ctx(lib52(), key=False)
    try:
        await click(p, "library-tools-btn")
        chk("nokey: helper btn present", await n(p, "match-helper-btn") == 1)
        chk("nokey: retry hidden", await n(p, "retry-unmatched-btn") == 0)
        await click(p, "match-helper-btn")
        chk("nokey message", await n(p, "match-no-key") == 1)
        chk("nokey no search input", await n(p, "match-query-input") == 0)
        await click(p, "match-make-custom-btn")
        await click(p, "custom-save-btn"); await p.wait_for_timeout(1200)
        chk("nokey custom saved", (await T(p, "match-tab-custom")).endswith("1"))
        chk("no tmdb calls", not tm.searches)
    finally:
        await ctx.close()


async def run_all():
    for f in (run_cards, run_table_custom, run_nokey):
        try:
            await f()
        except Exception as e:
            chk(f.__name__ + " crashed", False, repr(e)[:400])
    print("RESULT", RES)
