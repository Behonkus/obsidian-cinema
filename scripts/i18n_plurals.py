# Builds plural forms for every text with a {n} count, per language (frontend/src/lib/i18n/plurals.js).
import asyncio, json, os, re
from emergentintegrations.llm.chat import LlmChat, UserMessage
from i18n_translate import collect, load, SRC

FORMS = {"en": ["one", "other"], "de": ["one", "other"], "es": ["one", "other"], "fr": ["one", "other"], "uk": ["one", "few", "many", "other"]}
NAMES = {"en": "English", "de": "German", "es": "Spanish", "fr": "French", "uk": "Ukrainian"}
PATH = SRC + "/lib/i18n/plurals.js"


async def ask(lang, items):
    forms = FORMS[lang]
    chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"plural-{lang}-{len(items)}-{list(items)[0][:8]}",
                   system_message=(
                       f"You write {NAMES[lang]} plural forms for the UI of a movie-library app. Each input maps an English source string to its current {NAMES[lang]} text. "
                       f"{{n}} is a count. Return ONLY a JSON object mapping each source string to an object with exactly the CLDR plural keys {forms}, "
                       "each a full grammatical version of the text for that count category (fix noun, adjective and verb endings). Keep {n} and every other {placeholder} exactly. "
                       + ("For Ukrainian: one = 1, 21, 31 (постер), few = 2-4, 22-24 (постери), many = 0, 5-20, 25-30 (постерів), other = fractions (постера). " if lang == "uk" else "")
                       + "Only change words grammatically tied to the count {n} (the counted noun and words agreeing with it); never change any other part, e.g. 'in the last 7 days' stays fixed. Keep wording otherwise identical to the current text."))
    chat = chat.with_model("openai", "gpt-4.1")
    txt = (await chat.send_message(UserMessage(text=json.dumps(items, ensure_ascii=False)))).strip()
    return json.loads(txt[txt.find("{"): txt.rfind("}") + 1])


async def run(lang, keys, out):
    d = {k: k for k in keys} if lang == "en" else load(lang)
    items = {k: d[k] for k in keys if k in d}
    res = {}
    ks = list(items)
    for i in range(0, len(ks), 60):
        part = {k: items[k] for k in ks[i:i + 60]}
        for attempt in range(3):
            try:
                got = await ask(lang, part)
                for k, v in got.items():
                    ph = set(re.findall(r"\{\w+\}", k))
                    if k in part and "{n}%" not in k and isinstance(v, dict) and all(isinstance(v.get(f), str) and set(re.findall(r"\{\w+\}", v[f])) == ph for f in FORMS[lang]):
                        if len({v[f] for f in FORMS[lang]}) > 1:
                            res[k] = {f: v[f] for f in FORMS[lang]}
                break
            except Exception as e:
                print(lang, "retry", str(e)[:100], flush=True)
    out[lang] = res
    print(lang, len(res), "/", len(items), flush=True)


async def main():
    keys = [k for k in collect() if "{n}" in k]
    print("count keys:", len(keys), flush=True)
    out = {}
    await asyncio.gather(*(run(l, keys, out) for l in FORMS))
    open(PATH, "w", encoding="utf-8").write("// Plural forms per language, picked by Intl.PluralRules from the {n} count\nconst plurals = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\nexport default plurals;\n")
    print("DONE", flush=True)

asyncio.run(main())
