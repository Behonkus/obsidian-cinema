import { useEffect, useRef, useState } from "react";
import { tmdbGet, keywordsFrom } from "@/lib/tmdbMatcher";
import { currentLanguage } from "@/lib/i18n";

const BATCH = 100;
const GAP_MS = 350;

// Story tags for every matched title, plus the franchise (TMDB collection) for movies
// Also fills in full release dates for titles matched by older versions
// ...and re-fetches title, synopsis, tagline and poster in the app's language after the language is changed
const langOf = (m) => m.meta_lang || 'en';
export const needsTags = (m) => !!m.tmdb_id && (!Array.isArray(m.keywords) || (m.media_type !== 'tv' && m.collection_id === undefined) || (!m.custom_entry && langOf(m) !== currentLanguage));

// Title, synopsis, tagline and poster in the app's language; titles the user renamed and their own posters are left alone
function localized(m, d, tv) {
  if (!d) return { meta_lang: currentLanguage };
  const name = tv ? d.name : d.title;
  const out = { meta_lang: currentLanguage };
  if (d.overview) out.overview = d.overview;
  if (d.tagline !== undefined) out.tagline = d.tagline || m.tagline || null;
  if (name && m.tmdb_title && m.title === m.tmdb_title) { out.title = name; out.tmdb_title = name; }
  Object.assign(out, localPoster(m, d.poster_path && 'https://image.tmdb.org/t/p/w500' + d.poster_path));
  return out;
}

// Posters the user picked are never replaced; the English poster is kept aside so switching back restores it exactly
export function localPoster(m, url) {
  const isTmdb = !m.poster_path || String(m.poster_path).startsWith('https://image.tmdb.org/');
  if (m.poster_custom || !isTmdb) return {};
  if (currentLanguage === 'en') return m.poster_en ? { poster_path: m.poster_en, poster_en: null } : url ? { poster_path: url } : {};
  if (!url) return {};
  return langOf(m) === 'en' && m.poster_path && !m.poster_en ? { poster_path: url, poster_en: m.poster_path } : { poster_path: url };
}

// Quietly fetch TMDB story tags (keywords) for titles that don't have them yet, a few per second
export function useStoryTags(movies, setMovies, apiKey, paused) {
  const [progress, setProgress] = useState({ done: 0, total: 0, running: false });
  const moviesRef = useRef(movies);
  moviesRef.current = movies;
  const pendingCount = movies.reduce((n, m) => n + (needsTags(m) ? 1 : 0), 0);

  useEffect(() => {
    if (!apiKey || paused || !pendingCount) { setProgress(p => ({ ...p, running: false })); return; }
    let stop = false;
    const timer = setTimeout(async () => {
      const queue = moviesRef.current.filter(needsTags);
      const total = moviesRef.current.filter(m => m.tmdb_id).length;
      setProgress({ done: total - queue.length, total, running: true });
      let batch = {};
      const flush = () => {
        const b = batch; batch = {};
        if (Object.keys(b).length) setMovies(prev => prev.map(m => (b[m.id] && m.tmdb_id === b[m.id].tmdb_id ? { ...m, ...b[m.id].data } : m)));
      };
      for (let i = 0; i < queue.length && !stop; i++) {
        const m = queue[i];
        const meta = {};
        const tv = m.media_type === 'tv';
        const d = await tmdbGet(`/${tv ? 'tv' : 'movie'}/${m.tmdb_id}`, apiKey, { append_to_response: 'keywords' }, 0, meta);
        if (d || meta.status === 404) {
          const c = !tv && d && d.belongs_to_collection;
          const date = (d && (tv ? d.first_air_date : d.release_date)) || m.release_date || null;
          batch[m.id] = { tmdb_id: m.tmdb_id, data: { ...(tv ? { keywords: keywordsFrom(d), release_date: date, date_checked: true }
            : { keywords: keywordsFrom(d), collection_id: c ? c.id : null, collection_name: c ? c.name : (m.collection_name || null), release_date: date, date_checked: true }), ...localized(m, d, tv) } };
        }
        setProgress(p => ({ ...p, done: p.done + 1 }));
        if (Object.keys(batch).length >= BATCH) flush();
        await new Promise(r => setTimeout(r, GAP_MS));
      }
      flush();
      if (!stop) setProgress(p => ({ ...p, running: false }));
    }, 15000);
    return () => { stop = true; clearTimeout(timer); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, paused, pendingCount > 0]);

  return progress;
}
