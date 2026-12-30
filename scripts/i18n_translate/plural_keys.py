import asyncio, json, sys
sys.path.insert(0, "/app/scripts/i18n_translate")
from translate import ask, TRANSLATOR, REVIEWER, CATS
from extra import LANGS, ALL

# Usage: python3 plural_keys.py spec.json out.json   spec: {"{n} cards waiting": {"en": {"one": "...", "other": "..."}, "where": "..."}}
SPEC = json.load(open(sys.argv[1]))
CATS2 = dict(CATS, de=["one", "other"], es=["one", "many", "other"], fr=["one", "many", "other"], uk=["one", "few", "many", "other"])


async def run(lang):
    name, style = LANGS[lang]
    cats = CATS2[lang]
    items = {k: {"english": v["en"], "where": v["where"]} for k, v in SPEC.items()}
    sysmsg = (f"Senior software localiser, English to {name}. {style} For each key return the forms for the plural categories {json.dumps(cats)} "
              "(Unicode CLDR / Intl.PluralRules for this language). Keep {n} exactly. Output ONLY JSON: key -> {category: text}.")
    r = await ask(TRANSLATOR, sysmsg, json.dumps(items, ensure_ascii=False), f"pk-{lang}")
    rv = await ask(REVIEWER, f"Meticulous native {name} reviewer. Check grammar of each plural form for categories {json.dumps(cats)}; keep {{n}}. Output ONLY JSON key -> corrected {{category: text}} for keys needing changes, or {{}}.",
                   json.dumps(r, ensure_ascii=False), f"pkr-{lang}")
    out = {}
    for k in SPEC:
        v = rv.get(k) if isinstance(rv.get(k), dict) else r.get(k)
        if isinstance(v, dict) and all(isinstance(v.get(c), str) and "{n}" in v[c] for c in cats):
            out[k] = {c: v[c] for c in cats}
    return lang, out


async def main():
    res = dict(await asyncio.gather(*(run(l) for l in ALL)))
    res["en"] = {k: v["en"] for k, v in SPEC.items()}
    json.dump(res, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
    print("DONE", {l: len(v) for l, v in res.items()}, flush=True)

if __name__ == "__main__":
    asyncio.run(main())
