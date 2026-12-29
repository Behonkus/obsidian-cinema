import asyncio, json, subprocess, sys
sys.path.insert(0, "/app/scripts/i18n_translate")
from translate import LANGS, APP, RULES, ask, TRANSLATOR, REVIEWER, ph, CATS

DIRF = "/app/frontend/src/lib/i18n/"
LANGS.update({
    "de": ("German (de-DE)", "Use informal 'du' as the existing German translation does."),
    "es": ("Spanish (es-ES)", "Match the register of the existing Spanish translation shown in the examples."),
    "fr": ("French (fr-FR)", "Use 'vous' as the existing French translation does; French typography (space before : ? !)."),
    "uk": ("Ukrainian (uk-UA)", "Match the register of the existing Ukrainian translation shown in the examples."),
})
ALL = ["de", "es", "fr", "uk", "pt", "it", "pl", "nl", "ru", "zh", "ja"]
THEMES = ['Crimson', 'Ocean Blue', 'Emerald', 'Violet', 'Amber', 'Cyan', 'Rose', 'Lime', 'Sunset Orange', 'Teal', 'Bubblegum', 'Sky', 'Pastel Rose', 'Pastel Blue', 'Pastel Mint',
          'Pastel Lavender', 'Pastel Peach', 'Graphite', 'Silver', 'Slate', 'Navy', 'Steel Blue', 'Sage', 'Olive', 'Taupe', 'Burgundy', 'Plum', 'Rainbow', 'Disco', 'Ice Cream']
NEW = ['No poster data cached.', 'Fast', 'Good', 'Slow', '{n} titles · {mb} MB library.',
       'This PC is working hard. Closing other apps or using Small posters will help scrolling.',
       'Scrolling may stutter on this PC: switch Library Visual Effects to Lite for the smoothest feel.',
       'With {n} titles, Auto effects would keep scrolling lighter than Full.',
       'Everything looks quick. Your library loads 100 posters at a time as you scroll, so even huge collections stay smooth.',
       '{h}h {m}m', '{m}m', '{n}s', 'Could not save your library to disk — please check free disk space', '{actors} across {movies}',
       'just now', '{m}m ago', '{h}h {m}m ago', '{d}d ago'] + THEMES
HELP = {
    'No poster online? Auto-make one in Classic, Neon, Minimal or Retro, or grab a still from the video itself.': ['Classic', 'Neon', 'Minimal', 'Retro'],
    'Flip turns the poster over into the details window, Zoom-pop grows it out of its poster with a little bounce, Slide-up glides it in from below. Choose when it plays and how fast, or Off for instant opening.': ['Flip', 'Zoom-pop', 'Slide-up', 'Off'],
}
NOTES = ("Notes: theme names are colour-theme names in a picker (translate as natural colour/theme names). 'Fast', 'Good', 'Slow' are speed grades in a performance check. "
         "'{h}h {m}m', '{m}m' are a movie runtime (hours, minutes) and '{n}s' is seconds per poster in a slideshow: use the language's usual short unit abbreviations. "
         "'{m}m ago' etc. describe when the last backup was made. '{actors} across {movies}' joins two already-counted phrases like '120 actors' and '45 movies'.")


def load_js(lang):
    js = "const fs=require('fs');const s=fs.readFileSync(process.argv[1],'utf8').replace(/export default\\s+/,'module.exports=');const m={exports:{}};new Function('module',s)(m);process.stdout.write(JSON.stringify(m.exports));"
    out = subprocess.run(["node", "-e", js, DIRF + lang + ".js"], capture_output=True, text=True)
    return json.loads(out.stdout)


def append(lang, entries):
    p = DIRF + lang + ".js"
    s = open(p).read()
    add = "".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in entries.items() if f"\n  {json.dumps(k, ensure_ascii=False)}:" not in s)
    i = s.rindex("};")
    open(p, "w").write(s[:i] + add + s[i:])


def replace(lang, entries):
    p = DIRF + lang + ".js"
    s = open(p).read()
    for k, v in entries.items():
        kk = f"\n  {json.dumps(k, ensure_ascii=False)}: "
        i = s.find(kk)
        if i == -1:
            continue
        j = s.find("\n", i + 1)
        s = s[:i] + kk + json.dumps(v, ensure_ascii=False) + "," + s[j:]
    open(p, "w").write(s)


async def run(lang):
    d = load_js(lang)
    keys = [k for k in NEW if k not in d]
    name, style = LANGS[lang]
    examples = dict(list(d.items())[200:212])
    gl = {k: d[k] for k in ["Library", "Settings", "Posters", "Lite", "Full", "Auto", "Small", "Library Visual Effects", "Backup"] if k in d}
    sysm = (f"You are a senior software localiser translating UI strings from English into {name}. {style}\n{APP}\n{RULES}\n{NOTES}\n"
            f"Existing translations for style and terms:\n{json.dumps({**gl, **examples}, ensure_ascii=False)}")
    out = {}
    if keys:
        items = [{"id": str(i), "en": k} for i, k in enumerate(keys)]
        res = await ask(TRANSLATOR, sysm, "Translate these strings:\n" + json.dumps(items, ensure_ascii=False), f"x-{lang}")
        out = {k: res[str(i)] for i, k in enumerate(keys) if isinstance(res.get(str(i)), str) and ph(res[str(i)]) == ph(k)}
        rv = await ask(REVIEWER, f"You are a meticulous native {name} reviewer. {style}\n{NOTES}\nCorrect only real errors. Output ONLY JSON id -> corrected translation, or {{}}.",
                       json.dumps([{"id": str(i), "en": k, "translation": out.get(k)} for i, k in enumerate(keys)], ensure_ascii=False), f"xr-{lang}")
        for i, k in enumerate(keys):
            v = rv.get(str(i))
            if isinstance(v, str) and v.strip() and ph(v) == ph(k):
                out[k] = v
        append(lang, out)
    chips = {k: {c: d.get(c, c) for c in cs} for k, cs in HELP.items()}
    items = [{"id": str(i), "en": k, "current": d.get(k), "option_names_in_ui": chips[k]} for i, k in enumerate(HELP)]
    res = await ask(TRANSLATOR, sysm, "Re-translate these help texts so that they use exactly the option names shown in the UI (option_names_in_ui values), keeping the rest of the current translation where it is correct:\n" + json.dumps(items, ensure_ascii=False), f"h-{lang}")
    fixes = {k: res[str(i)] for i, k in enumerate(HELP) if isinstance(res.get(str(i)), str) and res[str(i)].strip()}
    replace(lang, fixes)
    actors = await ask(TRANSLATOR, f"Software localiser for {name}. Output ONLY JSON {{category: text}}.",
                       f"Give the {name} text '{{n}} actors' (count of actors) for each CLDR plural category of this language: "
                       + json.dumps(new_cats(lang)) + ". Keep {n}.", f"a-{lang}")
    print(f"[{lang}] new {len(out)}/{len(keys)}, help fixed {len(fixes)}", flush=True)
    return lang, {c: v for c, v in actors.items() if c in new_cats(lang) and "{n}" in v}


def new_cats(lang):
    return {"de": ["one", "other"], "es": ["one", "many", "other"], "fr": ["one", "many", "other"], "uk": ["one", "few", "many", "other"], **CATS}[lang]


async def main():
    res = await asyncio.gather(*(run(l) for l in ALL))
    json.dump(dict(res), open("/app/scripts/i18n_translate/actors_plurals.json", "w"), ensure_ascii=False, indent=1)
    print("EXTRA DONE", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
