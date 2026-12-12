import { useEffect, useState } from "react";
// Library-wide genre tools: custom genres plus rename/merge/remove rules that survive TMDB refreshes
const CUSTOM_KEY = 'obsidian_cinema_custom_genres';
const RULES_KEY = 'obsidian_cinema_genre_rules';

export const TMDB_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
  'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music',
  'Mystery', 'Romance', 'Science Fiction', 'TV Movie', 'Thriller',
  'War', 'Western',
];

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
export const genreName = (g) => (g && typeof g === 'object' && g.name ? g.name : String(g));
export const getCustomGenres = () => read(CUSTOM_KEY, []);
const saveCustom = (list) => localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
export const getGenreRules = () => ({ renames: {}, removed: [], ...read(RULES_KEY, {}) });
const saveRules = (r) => localStorage.setItem(RULES_KEY, JSON.stringify(r));
export const hasGenreRules = () => { const r = getGenreRules(); return r.removed.length > 0 || Object.keys(r.renames).length > 0; };
export const needsGenreUpkeep = (movies) => hasGenreRules() || movies.some(isGenreLocked);

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();

// Per-genre colours for chips and filters
const COLORS_KEY = 'obsidian_cinema_genre_colors';
export const GENRE_PALETTE = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#ec4899', '#a8a29e'];
export const getGenreColors = () => read(COLORS_KEY, {});
const hslHex = (h, sat = 70, l = 58) => {
  const a = (sat / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => { const k = (n + h / 30) % 12; const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
};
// Every genre gets a steady built-in colour until you pick your own
export const defaultGenreColor = (name) => {
  const i = TMDB_GENRES.indexOf(name);
  if (i >= 0) return hslHex((i * 360) / TMDB_GENRES.length);
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return hslHex(h, 60, 62);
};
export const genreColor = (name, colors = getGenreColors()) => colors[name] || defaultGenreColor(name);
export const setGenreColor = (name, hex) => {
  const c = getGenreColors();
  if (hex) c[name] = hex; else delete c[name];
  localStorage.setItem(COLORS_KEY, JSON.stringify(c));
  window.dispatchEvent(new Event('oc-genre-colors'));
};
const moveColor = (from, to) => { const c = getGenreColors(); if (c[from]) { if (to && !c[to]) c[to] = c[from]; delete c[from]; localStorage.setItem(COLORS_KEY, JSON.stringify(c)); window.dispatchEvent(new Event('oc-genre-colors')); } };
export const chipStyle = (hex) => (hex ? { backgroundColor: hex + '26', color: hex, borderColor: hex + '66' } : undefined);

// Genres set by hand on one title are stored in genres_locked and win over later TMDB refreshes
const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => genreName(x) === genreName(b[i]));
export const isGenreLocked = (m) => Array.isArray(m && m.genres_locked);

// Maps one title's genres through the saved rules; returns the same array when nothing changes
export function applyGenreRules(genres, rules = getGenreRules()) {
  if (!Array.isArray(genres) || genres.length === 0) return genres;
  const out = [];
  let changed = false;
  for (const g of genres) {
    let name = genreName(g);
    if (typeof g !== 'string') changed = true;
    for (let hop = 0; rules.renames[name] && hop < 10; hop++) { name = rules.renames[name]; changed = true; }
    if (rules.removed.includes(name)) { changed = true; continue; }
    if (out.some(x => sameName(x, name))) { changed = true; continue; }
    out.push(name);
  }
  return changed ? out : genres;
}

// Re-applies the rules across the library (after TMDB refreshes); same array back when nothing changed
export function enforceGenreRules(movies) {
  const rules = getGenreRules();
  let changed = false;
  const next = movies.map(m => {
    if (isGenreLocked(m)) {
      const locked = applyGenreRules(m.genres_locked, rules);
      if (locked === m.genres_locked && sameList(m.genres, locked)) return m;
      changed = true;
      return { ...m, genres: locked, genres_locked: locked };
    }
    const g = applyGenreRules(m.genres, rules);
    if (g === m.genres) return m;
    changed = true;
    return { ...m, genres: g };
  });
  return changed ? next : movies;
}

// Every genre name in use or available, with how many titles carry it
export function genreCounts(movies) {
  const rules = getGenreRules();
  const counts = new Map();
  const add = (n, c = 0) => { const key = [...counts.keys()].find(k => sameName(k, n)) || n; counts.set(key, (counts.get(key) || 0) + c); };
  TMDB_GENRES.forEach(g => { if (!rules.removed.includes(g) && !rules.renames[g]) add(g); });
  getCustomGenres().forEach(g => add(g));
  movies.forEach(m => (m.genres || []).forEach(g => add(genreName(g), 1)));
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
export const allGenreNames = (movies) => genreCounts(movies).map(([n]) => n);

export function createGenre(name) {
  const n = name.trim();
  if (!n) return false;
  const rules = getGenreRules();
  rules.removed = rules.removed.filter(r => !sameName(r, n));
  Object.keys(rules.renames).forEach(k => { if (sameName(k, n)) delete rules.renames[k]; });
  saveRules(rules);
  const custom = getCustomGenres();
  if (!custom.some(c => sameName(c, n))) saveCustom([...custom, n]);
  return true;
}

// Rename (or merge, when the new name already exists) everywhere
export function renameGenre(movies, from, to) {
  const target = to.trim();
  if (!target || from === target) return movies;
  const rules = getGenreRules();
  Object.keys(rules.renames).forEach(k => { if (rules.renames[k] === from) rules.renames[k] = target; });
  delete rules.renames[target];
  Object.keys(rules.renames).forEach(k => { if (k === rules.renames[k]) delete rules.renames[k]; });
  rules.renames[from] = target;
  rules.removed = rules.removed.filter(r => r !== target);
  saveRules(rules);
  const custom = getCustomGenres().filter(c => c !== from);
  if (!TMDB_GENRES.includes(target) && !custom.some(c => sameName(c, target))) custom.push(target);
  saveCustom(custom);
  moveColor(from, target);
  return enforceGenreRules(movies);
}

export function removeGenre(movies, name) {
  const rules = getGenreRules();
  if (!rules.removed.includes(name)) rules.removed.push(name);
  Object.keys(rules.renames).forEach(k => { if (rules.renames[k] === name) rules.removed.push(k); });
  saveRules(rules);
  saveCustom(getCustomGenres().filter(c => c !== name));
  moveColor(name, null);
  return enforceGenreRules(movies);
}

export function addGenreToTitles(movies, name, ids) {
  const set = new Set(ids);
  return movies.map(m => {
    if (!set.has(m.id)) return m;
    const cur = (m.genres || []).map(genreName);
    if (cur.some(g => sameName(g, name))) return m;
    const genres = [...cur, name];
    return isGenreLocked(m) ? { ...m, genres, genres_locked: genres } : { ...m, genres };
  });
}

// Live colour map for components
export const useGenreColors = () => {
  const [c, setC] = useState(getGenreColors);
  useEffect(() => { const on = () => setC(getGenreColors()); window.addEventListener('oc-genre-colors', on); return () => window.removeEventListener('oc-genre-colors', on); }, []);
  return c;
};
