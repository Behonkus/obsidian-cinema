import asyncio, json, sys
sys.path.insert(0, "/app/scripts/i18n_translate")
from translate import ask, TRANSLATOR, REVIEWER, ph, APP, RULES
from extra import LANGS, ALL, load_js, append

KEY = "Menus, movie details from TMDB, dates and the printable catalogue all follow your language. Switch any time from the flag in the top bar."


async def run(lang):
    d = load_js(lang)
    name, style = LANGS[lang]
    gl = {k: d[k] for k in ["Now in 12 languages", "Movie details in your language", "Printable catalogue", "Language"] if k in d}
    r = await ask(TRANSLATOR, f"Senior software localiser, English to {name}. {style}\n{APP}\n{RULES}\nExisting: {json.dumps(gl, ensure_ascii=False)}",
                  json.dumps([{"id": "0", "en": KEY, "where": "marketing website, under the heading 'Now in 12 languages' next to the 12 language flags"}], ensure_ascii=False), f"s-{lang}")
    v = r.get("0")
    rv = await ask(REVIEWER, f"Meticulous native {name} reviewer. {style} Correct only real errors. Output ONLY JSON id -> corrected translation, or {{}}.",
                   json.dumps([{"id": "0", "en": KEY, "translation": v}], ensure_ascii=False), f"sr-{lang}")
    if isinstance(rv.get("0"), str) and rv["0"].strip():
        v = rv["0"]
    append(lang, {KEY: v})
    print(lang, v, flush=True)


async def main():
    await asyncio.gather(*(run(l) for l in ALL))

if __name__ == "__main__":
    asyncio.run(main())
