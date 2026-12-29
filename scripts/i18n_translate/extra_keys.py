import asyncio, json, sys
sys.path.insert(0, "/app/scripts/i18n_translate")
from translate import ask, TRANSLATOR, REVIEWER, ph, APP, RULES
from extra import LANGS, ALL, load_js, append

# Usage: python3 extra_keys.py keys.json   (keys.json: {"English text": "where it appears"})
ITEMS = json.load(open(sys.argv[1]))


async def run(lang):
    d = load_js(lang)
    todo = {k: w for k, w in ITEMS.items() if k not in d}
    if not todo:
        return print(lang, "nothing new", flush=True)
    name, style = LANGS[lang]
    gl = {k: d[k] for k in ["Library", "titles", "folder", "Manage Folders", "Remove"] if k in d}
    batch = [{"id": str(i), "en": k, "where": w} for i, (k, w) in enumerate(todo.items())]
    r = await ask(TRANSLATOR, f"Senior software localiser, English to {name}. {style}\n{APP}\n{RULES}\nExisting terms: {json.dumps(gl, ensure_ascii=False)}",
                  json.dumps(batch, ensure_ascii=False), f"k-{lang}")
    rows = [{"id": b["id"], "en": b["en"], "translation": r.get(b["id"], "")} for b in batch]
    rv = await ask(REVIEWER, f"Meticulous native {name} reviewer. {style} Correct only real errors. Output ONLY JSON id -> corrected translation, or {{}}.",
                   json.dumps(rows, ensure_ascii=False), f"kr-{lang}")
    out = {}
    for b in batch:
        v = rv.get(b["id"]) if isinstance(rv.get(b["id"]), str) and rv[b["id"]].strip() else r.get(b["id"])
        if isinstance(v, str) and v.strip() and ph(v) == ph(b["en"]):
            out[b["en"]] = v
    append(lang, out)
    print(lang, out, flush=True)


async def main():
    await asyncio.gather(*(run(lang) for lang in ALL))

if __name__ == "__main__":
    asyncio.run(main())
