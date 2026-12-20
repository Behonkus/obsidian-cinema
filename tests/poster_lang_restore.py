# Poster language restore (v1.8.0): exec'd inside browser_automation; seeds a persisted mock library, routes TMDB, flips en->de->en
import json
EN = "https://image.tmdb.org/t/p/w500/EN_DEFAULT.jpg"
DE = "https://image.tmdb.org/t/p/w500/DE.jpg"
def mv(i, poster, **kw):
    d = {"id": f"n{i}", "title": f"EN Title {500+i}", "tmdb_title": f"EN Title {500+i}", "tmdb_id": 500+i, "year": 2000+i,
         "overview": f"EN overview {500+i}", "poster_path": poster, "keywords": [], "collection_id": None, "date_checked": True,
         "file_path": f"D:/Movies/m{i}.mkv", "file_name": f"m{i}.mkv", "media_type": "movie", "genres": ["Drama"]}
    d.update(kw); return d
MY_PICK = "https://image.tmdb.org/t/p/w500/MY_PICK.jpg"
LIB = [
  mv(1, EN),                                   # regression default
  mv(2, MY_PICK),                              # Case A legacy pick
  mv(3, EN),                                   # Case B: picked via Image URL in UI
  mv(4, "file:///C:/own.jpg"),                 # Case C file
  mv(5, "data:image/png;base64,AAAA"),         # Case C auto-made
  mv(6, "https://example.com/CUSTOM6.jpg", poster_custom=True),  # Case D re-match
  mv(7, "https://image.tmdb.org/t/p/w500/MY_PICK7.jpg"),        # Case E: legacy pick, en, keywords missing
]
del LIB[6]["keywords"]
INIT = """
if (!sessionStorage.getItem('TEST_init')) {
  sessionStorage.setItem('TEST_init','1');
  localStorage.setItem('obsidian_cinema_eula_accepted','1.8.0');
  localStorage.setItem('obsidian_cinema_last_seen_version','1.8.0');
  localStorage.setItem('obsidian_cinema_milestone','100000');
  localStorage.setItem('obsidian_cinema_local_dirs','["D:/Movies"]');
  localStorage.setItem('obsidian_cinema_tmdb_key','fake');
  localStorage.removeItem('obsidian_cinema_language');
  localStorage.removeItem('TEST_libstore');
}
const LIB = %s;
const rd = () => localStorage.getItem('TEST_libstore') || JSON.stringify(LIB);
const wr = (v) => { localStorage.setItem('TEST_libstore', String(v)); return true; };
const sync = {isElectron:()=>true, getLicense:async()=>({subscription_tier:'free', activated_at:'2026-01-01T00:00:00Z'}), getMachineId:async()=>'m1', getAppVersion:async()=>'1.8.0', libraryReadSync:rd, libraryWriteSync:wr, libraryWrite:async(v)=>wr(v)};
window.electronAPI = new Proxy({}, {get:(t,k)=> sync[k] || ((...a)=>{ const f=()=>{}; return String(k).startsWith('on')? f : Promise.resolve(null);})});
""" % json.dumps(LIB)
REQS = []
async def handler(route):
    url = route.request.url
    REQS.append(url.replace('api_key=fake', ''))
    path = url.split('api.themoviedb.org')[1].split('?')[0]
    parts = path.strip('/').split('/')
    de = 'language=de' in url
    if len(parts) == 3 and parts[1] == 'movie' and parts[2].isdigit():
        i = parts[2]
        body = {"id": int(i), "title": (f"DE Titel {i}" if de else f"EN Title {i}"), "overview": (f"DE Text {i}" if de else f"EN overview {i}"),
                "tagline": "", "poster_path": "/DE.jpg" if de else "/EN_DEFAULT.jpg", "keywords": {"keywords": []},
                "belongs_to_collection": None, "release_date": f"{2000+int(i)-500}-01-01", "genres": [{"id": 18, "name": "Drama"}],
                "vote_average": 7, "vote_count": 10, "original_title": f"EN Title {i}", "original_language": "en"}
        await route.fulfill(status=200, content_type='application/json', body=json.dumps(body))
    elif 'search' in path:
        res = [{"id": 506, "media_type": "movie", "title": "EN Title 506", "release_date": "2006-01-01", "poster_path": "/EN_DEFAULT.jpg", "overview": "x", "popularity": 5}]
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({"results": res, "total_results": 1, "total_pages": 1, "page": 1}))
    else:
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({}))

async def dump(tag):
    s = await page.evaluate("() => JSON.parse(localStorage.getItem('obsidian_cinema_local_movies')||'[]').map(m => ({id:m.id,title:m.title,overview:m.overview,poster:m.poster_path,poster_en:m.poster_en,custom:m.poster_custom,lang:m.meta_lang}))")
    print(f"=== {tag} ===")
    for m in s:
        print("  ", json.dumps(m))
    return {m['id']: m for m in s}
