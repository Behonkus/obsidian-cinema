import { useEffect, useRef, useState } from "react";
import { tmdbGet, keywordsFrom } from "@/lib/tmdbMatcher";

const BATCH = 40;
const GAP_MS = 350;

export const needsTags = (m) => !!m.tmdb_id && !Array.isArray(m.keywords);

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
        if (Object.keys(b).length) setMovies(prev => prev.map(m => (b[m.id] && m.tmdb_id === b[m.id].tmdb_id ? { ...m, keywords: b[m.id].tags } : m)));
      };
      for (let i = 0; i < queue.length && !stop; i++) {
        const m = queue[i];
        const meta = {};
        const d = await tmdbGet(`/${m.media_type === 'tv' ? 'tv' : 'movie'}/${m.tmdb_id}/keywords`, apiKey, {}, 0, meta);
        if (d || meta.status === 404) batch[m.id] = { tmdb_id: m.tmdb_id, tags: keywordsFrom({ keywords: d }) };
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
