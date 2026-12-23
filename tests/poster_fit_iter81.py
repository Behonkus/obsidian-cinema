# iter81: renders all 9 auto-poster styles for short/mid/long titles, with and without tagline; saves PNGs for inspection
# exec(open('/app/tests/missing_move_poster_iter80.py').read(), globals()) first, then exec this file.
import base64, os
POSTER = [mv("p1", 9401, "Up", "L:\\V\\Up (2009).mkv", year=2009),
          mv("p2", 9402, "The Lord of the Rings: The Return of the King", "L:\\V\\LOTR (2003).mkv", year=2003),
          mv("p4", 9404, "Eternal Sunshine of the Spotless Mind", "L:\\V\\ES (2004).mkv", year=2004),
          mv("p5", 9405, "The Shawshank Redemption", "L:\\V\\SR (1994).mkv", year=1994)]
STYLES = ["classic", "neon", "minimal", "retro", "noir", "pulp", "swiss", "filmstrip", "marquee"]
OUT = "/tmp/posters81"

async def render_all(page, base):
    os.makedirs(OUT, exist_ok=True)
    for m in POSTER:
        await page.goto(base + "/settings#/")
        await page.reload()
        await page.wait_for_selector(f'[data-testid="movie-card-{m["id"]}"]', timeout=15000)
        await page.wait_for_timeout(1500)
        await page.click(f'[data-testid="movie-card-{m["id"]}"]', force=True, position={"x": 30, "y": 100})
        await page.wait_for_timeout(800)
        await page.click('[data-testid="poster-auto-tab"]', force=True)
        await page.wait_for_timeout(500)
        for tag in ["", "Summer 2004"]:
            await page.fill('[data-testid="auto-poster-tagline-input"]', tag)
            for st in STYLES:
                await page.click(f'[data-testid="auto-poster-style-{st}"]', force=True)
                await page.wait_for_timeout(250)
                src = await page.get_attribute('[data-testid="auto-poster-preview"]', 'src')
                fn = f'{OUT}/{m["id"]}_{st}_{"tag" if tag else "notag"}.jpg'
                open(fn, "wb").write(base64.b64decode(src.split(",", 1)[1]))
        print("rendered", m["title"])
