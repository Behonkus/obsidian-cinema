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


PROMO = [("Neon Pursuit", "d70e8909ad30a0ab9496fc96d41b011f6508f5d7eab4fd5c5b8a6550622efd88", "Action", 1986),
         ("My Dog the Mayor", "e1a16bdc697721cc999af036e7019e3293bfb2a67dfcafd1880321f62b105fd0", "Family", 1997),
         ("The Basement Tapes", "d903755dfc75cfe96898757845896ecd0a28b33c5fb92b5336fa191153f9dd29", "Horror", 1988),
         ("Starline 9", "af25039fd127275708d4ba8b10fe2bc8ad888e9ee1a7ea9040951596ee189078", "Science Fiction", 1984),
         ("Summer on Maple Street", "f958fdb87b739bbd99aa794411dd205d773ff4d24a98edb8d63454e70ece5ee0", "Romance", 1995),
         ("Temple of the Jade Monkey", "696b85f46233da5e409409edd8efd2c22b3e15a0c87f7f39e56abdc4017221fb", "Action", 1989)]
IMG = "https://static.prod-images.emergentagent.com/jobs/2ff8f579-4e90-4c18-854e-f3fd4c43af64/images/%s.jpeg"


def promo_lib(n=48):
    out = []
    for i in range(n):
        t, img, g, y = PROMO[i % len(PROMO)]
        part = "" if i < len(PROMO) else " " + ["II", "III", "IV", "V", "VI", "VII", "VIII"][(i // len(PROMO) - 1) % 7]
        out.append({"id": f"p{i}", "title": t + part, "file_name": f"{t}{part}.mkv", "file_path": f"D:\\Movies\\{t}{part}.mkv",
                    "tmdb_id": 8000 + i, "media_type": "movie", "poster_path": IMG % img, "year": y + (i // len(PROMO)),
                    "genres": [g], "rating": 6 + (i % 4), "runtime": 95 + i, "overview": f"A made-up {g.lower()} favourite.",
                    "cast": [{"name": "Pat Example"}], "director": "Alex Director", "added_at": 1700000000000 + i * 1000})
    return out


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
