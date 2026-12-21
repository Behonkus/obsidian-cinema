# Collects every tr()/t() text in the app and fills the de/es/fr/uk dictionaries with AI translations (existing entries are kept).
import asyncio, json, os, re, sys, glob
from emergentintegrations.llm.chat import LlmChat, UserMessage

SRC = "/app/frontend/src"
LANGS = {"de": "German", "es": "Spanish (Spain)", "fr": "French (France)", "uk": "Ukrainian"}
BATCH = 70


def collect():
    keys = set()
    for f in glob.glob(SRC + "/**/*.js*", recursive=True):
        if "/lib/i18n/" in f:
            continue
        s = open(f, encoding="utf-8").read()
        for m in re.finditer(r'\b(?:tr|t)\(\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')', s):
            lit = m.group(1)
            try:
                keys.add(json.loads(lit) if lit[0] == '"' else lit[1:-1].replace("\\'", "'"))
            except Exception:
                pass
        for m in re.finditer(r'\btrn(?:Word)?\([^,]+,\s*"((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)"\)', s):
            keys.add("{n} " + json.loads('"' + m.group(2) + '"'))
    tour = open(SRC + "/lib/tourSlides.js", encoding="utf-8").read()
    for m in re.finditer(r'(?:title|text): "((?:[^"\\]|\\.)*)"', tour):
        keys.add(json.loads('"' + m.group(1) + '"'))
    for m in re.finditer(r'points: \[([^\]]*)\]', tour):
        for p in re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1)):
            keys.add(json.loads('"' + p + '"'))
    return sorted(k for k in keys if re.search(r"[A-Za-z]{2}", k))


def load(lang):
    path = f"{SRC}/lib/i18n/{lang}.js"
    body = open(path, encoding="utf-8").read()
    d = {}
    for m in re.finditer(r'^\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*"),\s*$', body, re.M):
        d[json.loads(m.group(1))] = json.loads(m.group(2))
    return d


def save(lang, d):
    name = LANGS[lang].split(" ")[0]
    lines = "".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in d.items())
    open(f"{SRC}/lib/i18n/{lang}.js", "w", encoding="utf-8").write(f"// {name}\nconst {lang} = {{\n{lines}}};\nexport default {lang};\n")


async def translate(lang, items, glossary):
    chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"i18n-{lang}-{len(items)}-{items[0][:10]}",
                   system_message=(
                       f"You translate the user interface of 'Obsidian Cinema', a Windows desktop app that catalogs a user's own movie and TV files, into {LANGS[lang]}. "
                       "Return ONLY a JSON object mapping each English string to its translation. Keep placeholders like {v0}, {n}, {label} exactly. "
                       "Keep symbols, arrows, emoji, punctuation style, leading bullets/dashes and file names. Keep brand names Obsidian Cinema, TMDB, Pro, GitHub, NAS, PDF unchanged. "
                       "Use the informal 'you' form (du / tú / tu / ти) consistently, short UI-friendly wording, normal sentence capitalisation (glossary terms are capitalised only as screen names or at the start of a sentence), and this glossary for consistency: " + json.dumps(glossary, ensure_ascii=False)))
    chat = chat.with_model("openai", "gpt-4.1")
    resp = await chat.send_message(UserMessage(text=json.dumps(items, ensure_ascii=False)))
    txt = resp.strip()
    txt = txt[txt.find("{"): txt.rfind("}") + 1]
    return json.loads(txt)


async def run_lang(lang, keys):
    d = load(lang)
    glossary = {k: d[k] for k in ["Library", "Stats", "Collections", "Lobby Mode", "Settings", "Franchise Vault", "Smart", "Quick Filters", "Manage genres", "Match Helper", "Update Library", "New Arrivals", "Favorites", "No Match", "Custom Entries"] if k in d}
    todo = [k for k in keys if k not in d]
    print(lang, "to translate:", len(todo), flush=True)
    for i in range(0, len(todo), BATCH):
        part = todo[i:i + BATCH]
        for attempt in range(3):
            try:
                out = await translate(lang, part, glossary)
                for k in part:
                    v = out.get(k)
                    if isinstance(v, str) and v.strip() and set(re.findall(r"\{\w+\}", k)) == set(re.findall(r"\{\w+\}", v)):
                        d[k] = v
                save(lang, d)
                print(lang, i + len(part), "/", len(todo), flush=True)
                break
            except Exception as e:
                print(lang, "retry", attempt, str(e)[:120], flush=True)


async def main():
    keys = collect()
    print("keys:", len(keys), flush=True)
    langs = sys.argv[1:] or list(LANGS)
    await asyncio.gather(*(run_lang(l, keys) for l in langs))
    print("DONE", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
