import asyncio, json, os, re, sys, uuid, random
from emergentintegrations.llm.chat import LlmChat, UserMessage

SRC = json.load(open('/app/scripts/i18n_translate/src.json'))
KEYS = list(SRC['de'].keys())
CONC = int(os.environ.get('CONC', '3'))
SEM = asyncio.Semaphore(CONC)
BATCH = 110
TRANSLATOR = ("anthropic", "claude-sonnet-5-5")
REVIEWER = ("openai", "gpt-5.5")

LANGS = {
    "pt": ("Brazilian Portuguese (pt-BR)", "Use 'você'. Natural Brazilian software wording (Configurações, Biblioteca, Coleções). Never European Portuguese spellings or terms."),
    "it": ("Italian (it-IT)", "Use informal 'tu' as modern Italian apps do. Natural Italian software wording."),
    "pl": ("Polish (pl-PL)", "Buttons and menu items use the short imperative/infinitive forms usual in Polish software (Zapisz, Anuluj). Messages address the user informally but politely. Correct Polish diacritics and grammatical cases."),
    "nl": ("Dutch (nl-NL)", "Use informal 'je/jij' as modern Dutch apps do. Natural Dutch software wording."),
    "ru": ("Russian (ru-RU)", "Address the user with 'вы' (lowercase). Natural Russian software wording, correct cases. Write е rather than ё, as most Russian software does, unless ё is needed to avoid ambiguity."),
    "zh": ("Simplified Chinese (zh-CN, mainland China)", "Use 你 (not 您). Use full-width Chinese punctuation (，。：；？！（）) inside Chinese sentences, but keep {placeholders}, numbers and Latin product names as is. No spaces between Chinese characters; a space between Chinese and Latin words is optional, be consistent: no spaces."),
    "ja": ("Japanese (ja-JP)", "Sentences in polite です/ます style; buttons, menus and labels in concise noun or dictionary forms as Japanese software does (保存, キャンセル, 設定). Use standard katakana UI loanwords (ライブラリ, コレクション, ポスター). Use Japanese punctuation (、。「」) and full-width ？！ inside Japanese sentences."),
}

APP = ("Obsidian Cinema is a Windows desktop app (plus a small website) for organising a personal movie and TV library stored on the user's own drives. "
       "It scans folders, matches titles with TMDB (The Movie Database) for posters, synopses, cast and genres, and offers collections, folders, smart search, stats, "
       "a 'Lobby Mode' full-screen poster showcase, a 'Franchise Vault' for sequels/franchises, duplicate and missing-file tools, backups, an auto poster maker, a PDF catalogue export, "
       "and a one-time 'Pro' licence (lifetime, licence key activated on one computer). The website has account, download, upgrade/checkout and licence pages.")

RULES = """Rules:
- Translate every string's meaning precisely for a software UI. Keep the tone short and natural, like a professionally localised app.
- Keep every {placeholder} exactly as written (same names, same braces, same count). Never translate text inside braces. You may move placeholders to fit grammar.
- Keep these untranslated: Obsidian Cinema, TMDB, Pro (the paid tier), Windows, PDF, AVI, MP4, URLs, email addresses, file paths, keyboard keys (Ctrl, Shift, Esc, Enter), version numbers.
- 'Binge Clock' stays in English (brand-like feature name), as the other translations did. Other feature names (Lobby Mode, Franchise Vault, Smart Search, Recently Deleted, Just Added, On This Day) get natural translations, used consistently.
- 'card' means a movie card (tile) in the library grid; 'title' usually means a movie/show item; 'licence/license' is a software licence; 'part' means one file of a multi-part film; 'folder' and 'directory' are both 'folder'.
- Keep leading/trailing punctuation, ellipses (…), arrows, bullets and symbols as in English. Keep line breaks (\\n) if present.
- Strings that are a single unit abbreviation such as "{d}s" or "{n}h" should use the target language's usual abbreviation.
- Reference translations in German (de) and French (fr) are given to clarify meaning; translate from English, but use them to resolve ambiguity.
- Output ONLY a JSON object mapping each id (string) to the translation. No commentary, no code fences."""


def ph(s):
    return sorted(re.findall(r"\{[^{}]+\}", s))


def parse_json(text):
    i = text.find("{")
    if i == -1:
        raise ValueError("no JSON object in reply: " + text[:200])
    obj, _ = json.JSONDecoder().raw_decode(text, i)
    return obj


async def ask(model, system, prompt, tag):
    for attempt in range(6):
        try:
            async with SEM:
                chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"{tag}-{uuid.uuid4()}", system_message=system)
                chat = chat.with_model(*model).with_params(max_tokens=16000)
                reply = await chat.send_message(UserMessage(text=prompt))
            return parse_json(reply)
        except Exception as e:
            wait = 10 * (attempt + 1) + random.random() * 5
            print(f"[{tag}] attempt {attempt + 1} failed: {str(e)[:200]}; retry in {wait:.0f}s", flush=True)
            await asyncio.sleep(wait)
    raise RuntimeError(f"{tag} failed permanently")


def ckpt_path(lang, stage):
    return f"/app/scripts/i18n_translate/ck_{lang}_{stage}.json"


def load_ck(lang, stage):
    p = ckpt_path(lang, stage)
    return json.load(open(p)) if os.path.exists(p) else {}


def save_ck(lang, stage, data):
    json.dump(data, open(ckpt_path(lang, stage), "w"), ensure_ascii=False)


async def glossary(lang):
    ck = load_ck(lang, "glossary")
    if ck:
        return ck
    name, style = LANGS[lang]
    terms = ["Library", "Collection", "Collections", "Folder", "Manage Folders", "Poster", "Card", "Settings", "Tools", "Stats", "Lobby Mode", "Franchise Vault",
             "Franchise", "Smart Search", "Recently Deleted", "Just Added", "On This Day", "Upgrade to Pro", "Licence key", "Activate", "Backup", "Restore",
             "Duplicate Detection", "Missing files", "Re-link moved files", "Update path", "Custom entry", "No match", "Match", "Watchlist", "Watched", "Rating",
             "Tag", "Genre", "Synopsis", "Tagline", "Cast", "Director", "Runtime", "Release year", "Decade", "Auto-make poster", "Export PDF catalogue", "What's new tour",
             "Sign in", "Dashboard", "Download", "Free", "Pro"]
    sysm = f"You are a senior software localiser translating UI into {name}. {style}\n{APP}"
    prompt = ("Create a consistent UI glossary for these English terms. Output ONLY a JSON object term->translation.\n" + json.dumps(terms))
    g = await ask(TRANSLATOR, sysm, prompt, f"{lang}-gloss")
    save_ck(lang, "glossary", g)
    return g


async def translate_batch(lang, idx, keys, gl, done):
    name, style = LANGS[lang]
    sysm = f"You are a senior software localiser translating UI strings from English into {name}. {style}\n{APP}\n{RULES}\nGlossary to use consistently:\n{json.dumps(gl, ensure_ascii=False)}"
    items = [{"id": str(i), "en": k, "de": SRC['de'].get(k), "fr": SRC['fr'].get(k)} for i, k in enumerate(keys)]
    res = await ask(TRANSLATOR, sysm, "Translate these strings:\n" + json.dumps(items, ensure_ascii=False), f"{lang}-t{idx}")
    out, bad = {}, []
    for i, k in enumerate(keys):
        v = res.get(str(i))
        if isinstance(v, str) and v.strip() and ph(v) == ph(k):
            out[k] = v
        else:
            bad.append(k)
    if bad:
        items = [{"id": str(i), "en": k, "de": SRC['de'].get(k), "fr": SRC['fr'].get(k)} for i, k in enumerate(bad)]
        res = await ask(TRANSLATOR, sysm, "Translate these strings. Placeholders in braces must match the English exactly:\n" + json.dumps(items, ensure_ascii=False), f"{lang}-t{idx}r")
        for i, k in enumerate(bad):
            v = res.get(str(i))
            if isinstance(v, str) and v.strip() and ph(v) == ph(k):
                out[k] = v
            else:
                print(f"[{lang}] UNRESOLVED placeholder issue: {k!r} -> {v!r}", flush=True)
    done.update(out)
    save_ck(lang, "t", done)
    print(f"[{lang}] batch {idx} translated ({len(done)}/{len(KEYS)})", flush=True)


async def review_batch(lang, idx, keys, tr, gl, reviewed):
    name, style = LANGS[lang]
    sysm = (f"You are a meticulous native {name} reviewer of software UI translations. {style}\n{APP}\n"
            "For each item, check the translation against the English for: wrong meaning, mistranslated software terms, grammar/case/gender/agreement errors, unnatural wording, "
            "inconsistency with the glossary, wrong register, untranslated English (except allowed names), and placeholder mistakes ({...} must match English exactly). "
            "Only correct real problems; do not rewrite good translations for style. "
            "Output ONLY a JSON object of corrections: id -> corrected translation. Output {} if everything is correct.\n"
            f"Glossary:\n{json.dumps(gl, ensure_ascii=False)}\nAllowed untranslated: Obsidian Cinema, TMDB, Pro, Binge Clock, Windows, PDF, file formats, keys, URLs.")
    items = [{"id": str(i), "en": k, "translation": tr[k]} for i, k in enumerate(keys) if k in tr]
    res = await ask(REVIEWER, sysm, json.dumps(items, ensure_ascii=False), f"{lang}-r{idx}")
    fixes = 0
    for i, k in enumerate(keys):
        v = res.get(str(i))
        if isinstance(v, str) and v.strip() and ph(v) == ph(k) and v != tr.get(k):
            reviewed[k] = {"old": tr.get(k), "new": v}
            fixes += 1
    reviewed[f"__batch_{idx}"] = True
    save_ck(lang, "r", reviewed)
    print(f"[{lang}] batch {idx} reviewed, {fixes} corrections", flush=True)


async def plurals(lang, cats):
    ck = load_ck(lang, "plurals")
    if ck:
        return ck
    P = SRC['plurals']
    keys = sorted({k for l in P for k in P[l]})
    name, style = LANGS[lang]
    items = [{"id": str(i), "key": k, "english_one": P['en'].get(k, {}).get('one', k), "english_other": P['en'].get(k, {}).get('other', k),
              "ukrainian": P['uk'].get(k)} for i, k in enumerate(keys)]
    sysm = (f"You are a senior software localiser for {name}. {style}\n{APP}\n"
            f"Each item is a UI message containing a count {{n}} (or another numeric placeholder). Produce the {name} text for each CLDR plural category: {', '.join(cats)}. "
            "Use correct noun/verb agreement for each category (e.g. Polish/Russian one/few/many forms). 'many' in Portuguese/Italian is for very large round numbers like 1,000,000 and usually equals 'other' with 'de'. "
            "Keep every {placeholder} exactly. Output ONLY JSON: id -> {category: text}.")
    res = {}
    for b in range(0, len(items), 12):
        res.update(await ask(TRANSLATOR, sysm + " Escape any double quotes inside strings as \\\".", json.dumps(items[b:b + 12], ensure_ascii=False), f"{lang}-plurals{b}"))
    out = {}
    for i, k in enumerate(keys):
        forms = res.get(str(i)) or {}
        good = {c: forms[c] for c in cats if isinstance(forms.get(c), str) and ph(forms[c]) == ph(k)}
        if "other" in good:
            out[k] = good
        else:
            print(f"[{lang}] plural skipped {k!r}", flush=True)
    save_ck(lang, "plurals", out)
    return out


GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery", "Romance",
          "Science Fiction", "TV Movie", "Thriller", "War", "Western", "Action & Adventure", "Kids", "News", "Reality", "Sci-Fi & Fantasy", "Soap", "Talk", "War & Politics"]


async def genres(lang):
    ck = load_ck(lang, "genres")
    if ck:
        return ck
    name, _ = LANGS[lang]
    sysm = f"You know TMDB (The Movie Database) localisation very well. Give TMDB's official movie and TV genre names as shown on TMDB in {name}. Output ONLY JSON English->{name}."
    res = await ask(TRANSLATOR, sysm, json.dumps(GENRES), f"{lang}-genres")
    out = {g: res[g] for g in GENRES if isinstance(res.get(g), str)}
    save_ck(lang, "genres", out)
    return out


CATS = {"pt": ["one", "many", "other"], "it": ["one", "many", "other"], "pl": ["one", "few", "many", "other"], "nl": ["one", "other"],
        "ru": ["one", "few", "many", "other"], "zh": ["other"], "ja": ["other"]}


async def run_lang(lang):
    gl = await glossary(lang)
    done = load_ck(lang, "t")
    todo = [k for k in KEYS if k not in done]
    batches = [todo[i:i + BATCH] for i in range(0, len(todo), BATCH)]
    await asyncio.gather(*(translate_batch(lang, i, b, gl, done) for i, b in enumerate(batches)))
    reviewed = load_ck(lang, "r")
    rb = [KEYS[i:i + BATCH] for i in range(0, len(KEYS), BATCH)]
    await asyncio.gather(*(review_batch(lang, i, b, done, gl, reviewed) for i, b in enumerate(rb) if not reviewed.get(f"__batch_{i}")))
    final = {k: (reviewed[k]["new"] if k in reviewed else done[k]) for k in KEYS if k in done}
    pl = await plurals(lang, CATS[lang])
    gn = await genres(lang)
    json.dump({"dict": final, "plurals": pl, "genres": gn}, open(f"/app/scripts/i18n_translate/out_{lang}.json", "w"), ensure_ascii=False, indent=1)
    print(f"[{lang}] DONE: {len(final)}/{len(KEYS)} strings, {sum(1 for k in reviewed if not k.startswith('__'))} review fixes, {len(pl)} plurals, {len(gn)} genres", flush=True)


async def main():
    langs = sys.argv[1:] or list(LANGS)
    await asyncio.gather(*(run_lang(l) for l in langs))
    print("ALL DONE", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
