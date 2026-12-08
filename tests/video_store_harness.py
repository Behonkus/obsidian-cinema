# Simulated Electron + seeded library for the Rewind Video store
import json

GENRES = ["Action", "Comedy", "Horror", "Drama", "Science Fiction", "Family", "Thriller", "Romance"]


def store_lib(n=60):
    lib = []
    for i in range(n):
        g = GENRES[i % len(GENRES)]
        lib.append({"id": f"s{i}", "title": f"Test Feature {i}", "file_name": f"Test Feature {i}.mkv",
                    "file_path": f"D:\\Movies\\Test Feature {i}.mkv", "tmdb_id": 9000 + i, "media_type": "movie",
                    "poster_path": f"https://picsum.photos/seed/rv{i}/300/450", "year": 1980 + (i % 40),
                    "genres": [g], "rating": 5 + (i % 5), "runtime": 90 + i, "overview": f"A made-up {g.lower()} film number {i}.",
                    "cast": [{"name": "Pat Example"}, {"name": "Sam Sample"}], "director": "Alex Director",
                    "added_at": 1700000000000 + i * 1000})
    return lib


def init_script(pro=True, lib=None):
    lib = lib if lib is not None else store_lib()
    return """
(() => {
  if (!sessionStorage.getItem('seeded')) {
    sessionStorage.setItem('seeded','1');
    sessionStorage.setItem('fakeLibFile', %s);
    localStorage.setItem('obsidian_cinema_local_dirs', JSON.stringify(['D:\\\\Movies']));
    localStorage.setItem('obsidian_cinema_eula_accepted', '1.7.8');
    localStorage.setItem('obsidian_cinema_last_seen_version', '1.7.8');
    localStorage.setItem('obsidian_cinema_skip_poster_tip', 'true');
    localStorage.setItem('obsidian_cinema_favorites', JSON.stringify(['s3','s7']));
  }
  localStorage.setItem('obsidian_cinema_is_pro', '%s');
  window.__opened = [];
  const impl = {
    isElectron: () => true,
    libraryReadSync: () => sessionStorage.getItem('fakeLibFile'),
    libraryWriteSync: (v) => { sessionStorage.setItem('fakeLibFile', v); return true; },
    libraryWrite: (v) => { sessionStorage.setItem('fakeLibFile', v); return Promise.resolve(true); },
    getLicense: () => Promise.resolve(%s),
    getDrives: () => Promise.resolve([]),
    getMachineId: () => Promise.resolve('test-machine'),
    openPath: (p) => { window.__opened.push(p); return Promise.resolve(''); },
  };
  window.electronAPI = new Proxy(impl, { get(t,k){ if (k in t) return t[k]; if (typeof k==='symbol') return undefined; return () => Promise.resolve(null); } });
})();
""" % (json.dumps(json.dumps(lib)), 'true' if pro else 'false',
       "{subscription_tier: 'pro', license_key: 'TEST-PRO', activated_at: '2026-01-01T00:00:00Z'}" if pro else "{subscription_tier: 'free', activated_at: '2026-01-01T00:00:00Z'}")
