import { useEffect, useState } from "react";
import { tmdbGet } from "@/lib/tmdbMatcher";

const CACHE_KEY = "obsidian_cinema_franchise_cache";
const MAX_AGE = 30 * 24 * 3600 * 1000;
const today = () => new Date().toISOString().slice(0, 10);
const byDate = (a, b) => String(a.release_date || "9999").localeCompare(String(b.release_date || "9999"));

// Parsed once per session and kept in memory; saved back to disk in batches
let memCache = null;
const readCache = () => {
  if (!memCache) { try { memCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { memCache = {}; } }
  return memCache;
};
const writeCache = () => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(memCache)); } catch { /* storage full */ } };
const SAVE_EVERY = 25;

// Owned movies grouped by TMDB collection, each list in release order
export function groupFranchises(movies) {
  const map = new Map();
  movies.forEach((m) => {
    if (!m.collection_id || m.media_type === "tv") return;
    if (!map.has(m.collection_id)) map.set(m.collection_id, { id: m.collection_id, name: m.collection_name || "Series", owned: [] });
    map.get(m.collection_id).owned.push(m);
  });
  map.forEach((f) => f.owned.sort(byDate));
  return map;
}

// Merge owned titles with TMDB's full part list: released, missing, upcoming and completion
export function franchiseStatus(f, info) {
  const now = today();
  const ownedIds = new Set(f.owned.map((m) => m.tmdb_id));
  const parts = info ? info.parts : f.owned.map((m) => ({ id: m.tmdb_id, title: m.title, release_date: m.release_date, poster_path: m.poster_path }));
  const released = parts.filter((p) => p.release_date && p.release_date <= now);
  const upcoming = parts.filter((p) => !p.release_date || p.release_date > now);
  const missing = released.filter((p) => !ownedIds.has(p.id));
  const ownedCount = released.filter((p) => ownedIds.has(p.id)).length || f.owned.length;
  const total = Math.max(released.length, ownedCount);
  const minutes = f.owned.reduce((n, m) => n + (Number(m.runtime) || 0), 0);
  return { ...f, name: (info && info.name) || f.name, poster: info && info.poster_path, parts, released, upcoming, missing, ownedIds, ownedCount, total, complete: !!info && total > 1 && missing.length === 0, minutes, known: !!info };
}

export const getCachedFranchise = (id) => readCache()[id] || null;
export const readFranchiseCache = readCache;

// Fetch full part lists from TMDB for franchises not cached (or older than 30 days), one at a time
export function useFranchiseInfo(ids, apiKey) {
  const [info, setInfo] = useState(() => ({ ...readCache() }));
  const [loading, setLoading] = useState(null);
  const key = ids.join(",");
  useEffect(() => {
    const cache = readCache();
    const todo = ids.filter((id) => !cache[id] || Date.now() - cache[id].fetched_at > MAX_AGE);
    if (!apiKey || !todo.length) { setLoading(null); return; }
    let stop = false, fresh = 0, done = 0;
    // Save and refresh the screen every SAVE_EVERY lookups instead of after each one
    const publish = () => { if (fresh) { writeCache(); fresh = 0; } setInfo({ ...cache }); };
    setLoading({ done: 0, total: todo.length });
    (async () => {
      for (const id of todo) {
        if (stop) break;
        const d = await tmdbGet(`/collection/${id}`, apiKey);
        if (d) {
          cache[id] = { name: d.name, poster_path: d.poster_path ? "https://image.tmdb.org/t/p/w500" + d.poster_path : null, fetched_at: Date.now(),
            parts: (d.parts || []).map((p) => ({ id: p.id, title: p.title, release_date: p.release_date || null, poster_path: p.poster_path ? "https://image.tmdb.org/t/p/w342" + p.poster_path : null })).sort(byDate) };
          fresh++;
        }
        done++;
        if (done % SAVE_EVERY === 0 && !stop) { publish(); setLoading({ done, total: todo.length }); }
        await new Promise((r) => setTimeout(r, 120));
      }
      if (!stop) { publish(); setLoading(null); }
    })();
    return () => { stop = true; if (fresh) writeCache(); setLoading(null); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, apiKey]);
  return [info, loading];
}

export const formatBinge = (min) => {
  if (!min) return "unknown length";
  const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  return [d && `${d}d`, h && `${h}h`, !d && m && `${m}m`].filter(Boolean).join(" ");
};

// The next owned part after this one, in release order
export function nextInSeries(movie, movies) {
  if (!movie || !movie.collection_id) return null;
  const owned = movies.filter((m) => m.collection_id === movie.collection_id && m.id !== movie.id && m.media_type !== "tv").sort(byDate);
  return owned.find((m) => byDate(m, movie) > 0) || null;
}
