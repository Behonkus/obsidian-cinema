# Compare per-screen text segments of each language with English; print leftovers (same text as English) and overflow findings
import json, re
en = json.load(open('/tmp/i18n_en.json'))
IGNORE = re.compile(r'^(Alien|Unknown Home Video|Sigourney Weaver|Ripley|English text|D:/Movies/.*|Horror|Obsidian.*|v?\d[\d.]*|.*\.mkv|TMDB|Smart|Close|Lite|Iris|Auto|S|M|L|Rainbow|Disco|Ice Cream|Neon|Normal|Binge Clock|Playlist|PLAYLIST|Genres?|GENRES|Action|Adventure|Animation|Comedy|Crime|Documentary|Drama|Family|Fantasy|History|Music|Mystery|Romance|Science Fiction|Thriller|TV Movie|War|Western|Franchise Vault)$')
for lang in ['de', 'es', 'fr', 'uk']:
    d = json.load(open(f'/tmp/i18n_{lang}.json'))
    print(f'===== {lang} errors={d.get("errors")} toast={d.get("toast_custom")}')
    for scr in ['detail', 'genres', 'vault', 'folders', 'lobby', 'settings', 'stats', 'tour']:
        a, b = en.get(scr, {}), d.get(scr, {})
        if 'error' in b or 'error' in a:
            print(scr, 'ERROR', a.get('error'), b.get('error')); continue
        ens = set(a.get('segs', []))
        left = [s for s in b.get('segs', []) if s in ens and re.search(r'[A-Za-z]{3}', s) and not IGNORE.match(s) and not s.startswith('OVF')]
        ovf = b.get('ovf') or [s for s in b.get('segs', []) if s.startswith('OVF')]
        print(f'-- {scr}: leftovers({len(left)}): {left[:40]}')
        if ovf: print(f'   overflow: {ovf}')
