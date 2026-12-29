import asyncio, json, sys
sys.path.insert(0, "/app/scripts/i18n_translate")
from translate import ask, TRANSLATOR, REVIEWER, ph, APP, RULES
from extra import LANGS, ALL, load_js, append, new_cats

NEW2 = ['Checking…', '{mb} MB library.', 'Fast [speed grade]', 'Good [speed grade]', 'Slow [speed grade]',
        'Load [measurement]', 'Search [measurement]', 'Sort [measurement]', 'Scroll [measurement]', '{n} ms', 'TV SERIES [one show]']
NOTE = ("Text in [square brackets] at the end of a key is context only: do NOT include it in the translation. "
        "'Fast/Good/Slow [speed grade]' are grades shown next to a timing in a speed check (use the neutral/adverb or masculine form that reads as a rating, e.g. French 'Rapide/Bon/Lent'). "
        "'Load/Search/Sort/Scroll [measurement]' are nouns naming what was measured (e.g. French 'Chargement/Recherche/Tri/Défilement'), shown in capitals. "
        "'{n} ms' is milliseconds with the local unit abbreviation. 'TV SERIES [one show]' is a badge on ONE TV show, so singular (Russian 'СЕРИАЛ'), written in capitals. "
        "'{mb} MB library.' follows a title count, as in '1,200 titles · 3.4 MB library.' (use the local megabyte abbreviation). 'Checking…' is a busy label on a button.")


async def run(lang):
    d = load_js(lang)
    name, style = LANGS[lang]
    gl = {k: d[k] for k in ["Library", "Settings", "TV SERIES", "Slow", "Load", "Search", "Sort", "Scroll", "{n} actors"] if k in d}
    sysm = f"You are a senior software localiser translating UI strings from English into {name}. {style}\n{APP}\n{RULES}\n{NOTE}\nExisting translations: {json.dumps(gl, ensure_ascii=False)}"
    keys = [k for k in NEW2 if k not in d]
    items = [{"id": str(i), "en": k} for i, k in enumerate(keys)]
    res = await ask(TRANSLATOR, sysm, "Translate:\n" + json.dumps(items, ensure_ascii=False), f"y-{lang}")
    out = {k: res[str(i)] for i, k in enumerate(keys) if isinstance(res.get(str(i)), str) and ph(res[str(i)]) == ph(k)}
    rv = await ask(REVIEWER, f"Meticulous native {name} reviewer. {style}\n{NOTE}\nCorrect only real errors. Output ONLY JSON id -> corrected translation, or {{}}.",
                   json.dumps([{"id": str(i), "en": k, "translation": out.get(k)} for i, k in enumerate(keys)], ensure_ascii=False), f"yr-{lang}")
    for i, k in enumerate(keys):
        v = rv.get(str(i))
        if isinstance(v, str) and v.strip() and ph(v) == ph(k):
            out[k] = v
    cats = new_cats(lang)
    pl = await ask(TRANSLATOR, f"Software localiser for {name}. {style} Output ONLY JSON.",
                   "A stats line reads, in English, '(120 actors across 45 movies)'. It is built from two parts: ACTORS = the existing translation of '{n} actors' "
                   + json.dumps(gl.get("{n} actors"), ensure_ascii=False) + " (already plural-aware) and MOVIES = a new plural-aware phrase meaning 'across/in {n} movies' "
                   "(include the preposition and the grammatical case it requires, e.g. Polish 'w {n} filmie' / 'w {n} filmach', Russian 'в {n} фильме' / 'в {n} фильмах', German 'in {n} Film' / 'in {n} Filmen'). "
                   f"Return {{\"movies\": {{category: text}} for categories {json.dumps(cats)}, \"template\": text}} where template joins the parts using the placeholders {{actors}} and {{inMovies}} "
                   "in the natural word order for this language (English: '{actors} {inMovies}'). Keep {n}.", f"p-{lang}")
    movies = {c: v for c, v in (pl.get("movies") or {}).items() if c in cats and "{n}" in v}
    tpl = pl.get("template") if isinstance(pl.get("template"), str) and ph(pl["template"]) == ph("{actors} {inMovies}") else "{actors} {inMovies}"
    out["{actors} {inMovies}"] = tpl
    append(lang, out)
    print(f"[{lang}] {len(out)} strings, movies plural {movies}, template {tpl}", flush=True)
    return lang, movies


async def main():
    res = dict(await asyncio.gather(*(run(l) for l in ALL)))
    res["en"] = {"one": "across {n} movie", "other": "across {n} movies"}
    json.dump(res, open("/app/scripts/i18n_translate/inmovies_plurals.json", "w"), ensure_ascii=False, indent=1)
    print("EXTRA2 DONE", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
