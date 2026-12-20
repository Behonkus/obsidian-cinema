# Native-speaker proofreading pass over the de/es/fr/uk dictionaries; only corrected entries are replaced.
import asyncio, json, os, re, sys
from emergentintegrations.llm.chat import LlmChat, UserMessage
from i18n_translate import load, save, LANGS

RULES = {
    "de": "Use correct German noun capitalisation, natural UI German, du-form.",
    "es": "Use sentence case (no English Title Case: 'Mi biblioteca de películas'), natural Spain Spanish UI, tú-form, 'Series de TV'.",
    "fr": "Use sentence case, infinitives for button and menu labels ('Activer la licence Pro'), a space before ! ? : and %, tu-form.",
    "uk": "No capital letters on common nouns mid-sentence ('до бібліотеки', 'колекції'), correct case endings ('локального диска'), commas before subordinate clauses ('Обери, як ...'), ти-form.",
}


async def review(lang, part):
    chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"review-{lang}-{list(part)[0][:12]}-{len(part)}",
                   system_message=(
                       f"You are a native {LANGS[lang]} UI copy editor for 'Obsidian Cinema', a desktop app that catalogs the user's own movie files. "
                       "Input maps English source strings to current translations. Fix only real problems: grammar, wrong meaning, unnatural wording, punctuation, capitalisation. "
                       + RULES[lang] + " Keep every {placeholder}, symbol, arrow and brand name (Obsidian Cinema, TMDB, Pro, Smart Search terms) exactly. Keep length similar. "
                       "Return ONLY a JSON object with the entries you changed (English key -> corrected translation). Return {} if nothing needs fixing."))
    chat = chat.with_model("openai", "gpt-4.1")
    txt = (await chat.send_message(UserMessage(text=json.dumps(part, ensure_ascii=False)))).strip()
    return json.loads(txt[txt.find("{"): txt.rfind("}") + 1])


async def run(lang):
    d = load(lang)
    keys = list(d)
    changed = 0
    for i in range(0, len(keys), 100):
        part = {k: d[k] for k in keys[i:i + 100]}
        for attempt in range(3):
            try:
                got = await review(lang, part)
                for k, v in got.items():
                    if k in part and isinstance(v, str) and v.strip() and v != d[k] and set(re.findall(r"\{\w+\}", k)) == set(re.findall(r"\{\w+\}", v)):
                        d[k] = v; changed += 1
                break
            except Exception as e:
                print(lang, "retry", str(e)[:100], flush=True)
        save(lang, d)
    print(lang, "changed", changed, "of", len(keys), flush=True)


async def main():
    await asyncio.gather(*(run(l) for l in (sys.argv[1:] or list(LANGS))))
    print("DONE", flush=True)

asyncio.run(main())
