# Details language confirm + English copy restore (v1.8.0): exec'd inside browser_automation; seeds persisted mock library, routes TMDB (de/fr/en)
import json
TMDB_IMG = "https://image.tmdb.org/t/p/w500"
EN = TMDB_IMG + "/EN_DEFAULT.jpg"
def mv(i, poster=None, **kw):
    d = {"id": f"n{i}", "title": f"EN Title {500+i}", "tmdb_title": f"EN Title {500+i}", "tmdb_id": 500+i, "year": 2000+i,
         "overview": f"EN overview {500+i}", "tagline": f"EN tag {500+i}", "poster_path": poster or (TMDB_IMG + f"/EN_{500+i}.jpg"),
         "keywords": [], "collection_id": None, "date_checked": True, "aka": [], "metadata_updated_at": "2026-01-01T00:00:00Z",
         "file_path": f"D:/Movies/m{i}.mkv", "file_name": f"m{i}.mkv", "media_type": "movie", "genres": ["Drama"]}
    d.update(kw); return d
LIB = [
  mv(1),                                                         # plain default
  mv(2, TMDB_IMG + "/PICK2.jpg", poster_custom=True),           # picked poster
  mv(3, "file:///C:/own3.jpg", tmdb_id=None, custom_entry=True, tmdb_title=None),  # custom entry
  mv(4),                                                         # rename title in de via UI
  mv(5),                                                         # edit synopsis in de via UI
  mv(6),                                                         # poster edited in de (storage)
  mv(7, aka=None, metadata_updated_at=None),                     # goes through fetchDetailsForMovie (bg details) path
]
INIT = """
if (!sessionStorage.getItem('TEST_init')) {
  sessionStorage.setItem('TEST_init','1');
  localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
  localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
  localStorage.setItem('obsidian_cinema_milestone','100000');
  localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
  localStorage.setItem('obsidian_cinema_tmdb_key','fake');
  localStorage.setItem('obsidian_cinema_language','en');
  localStorage.setItem('obsidian_cinema_language_tip_seen','1');
  localStorage.removeItem('obsidian_cinema_localize_details');
  localStorage.removeItem('obsidian_cinema_details_language_applied');
  localStorage.removeItem('TEST_libstore');
}
const LIB = %s;
const rd = () => localStorage.getItem('TEST_libstore') || JSON.stringify(LIB);
const wr = (v) => { localStorage.setItem('TEST_libstore', String(v)); return true; };
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:rd, libraryWriteSync:wr, libraryWrite:async(v)=>wr(v)};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % json.dumps(LIB)
REQS = []
def lang_of(url):
    for c in ("de", "fr", "es", "uk"):
        if f"language={c}" in url: return c.upper()
    return "EN"
async def handler(route):
    url = route.request.url
    REQS.append(url.replace('api_key=fake', ''))
    path = url.split('api.themoviedb.org')[1].split('?')[0]
    parts = path.strip('/').split('/')
    L = lang_of(url)
    if len(parts) == 3 and parts[1] == 'movie' and parts[2].isdigit():
        i = parts[2]
        en = L == "EN"
        body = {"id": int(i), "title": (f"EN Title {i}" if en else f"{L} Titel {i}"), "overview": (f"EN overview {i}" if en else f"{L} Text {i}"),
                "tagline": (f"EN tag {i}" if en else f"{L} tag {i}"), "poster_path": f"/EN_{i}.jpg" if en else f"/{L}_{i}.jpg", "keywords": {"keywords": []},
                "belongs_to_collection": None, "release_date": f"{2000+int(i)-500}-01-01", "genres": [{"id": 18, "name": "Drama"}],
                "vote_average": 7, "vote_count": 10, "original_title": f"EN Title {i}", "original_language": "en"}
        await route.fulfill(status=200, content_type='application/json', body=json.dumps(body))
    elif 'search' in path:
        res = [{"id": 599, "media_type": "movie", "title": "EN Title 599", "release_date": "2006-01-01", "poster_path": "/EN_599.jpg", "overview": "x", "popularity": 5}]
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({"results": res, "total_results": 1, "total_pages": 1, "page": 1}))
    else:
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({}))

async def dump(tag):
    s = await page.evaluate("() => JSON.parse(localStorage.getItem('TEST_libstore')||'[]').map(m => ({id:m.id,title:m.title,tmdb_title:m.tmdb_title,overview:m.overview,tagline:m.tagline,poster:(m.poster_path||'').split('/').pop(),poster_en:m.poster_en,custom:m.poster_custom,lang:m.meta_lang,aka:m.aka,en_copy:m.en_copy,l10n:!!m.l10n_vals}))")
    print(f"=== {tag} ===")
    for m in s:
        print("  ", json.dumps(m))
    return {m['id']: m for m in s}
