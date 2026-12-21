import { useEffect, useRef, useState } from "react";
import { X, Star } from "lucide-react";
import { thumbUrl } from "@/lib/tmdbMatcher";
import { tr, num1 } from "@/lib/i18n";

export const LOBBY_FX_KEY = 'obsidian_cinema_lobby_fx';
export const getLobbyFx = () => (localStorage.getItem(LOBBY_FX_KEY) === 'fade' ? "fade" : "random");
export const setLobbyFx = (v) => localStorage.setItem(LOBBY_FX_KEY, v);
const COMING_KEY = 'obsidian_cinema_lobby_coming_soon';
export const getComingSoonOn = () => localStorage.getItem(COMING_KEY) !== 'off';
export const setComingSoonOn = (on) => localStorage.setItem(COMING_KEY, on ? 'on' : 'off');
const WEEK_MS = 7 * 24 * 3600 * 1000;
// Newest first, one card per poster
export const recentlyAdded = (list) => {
  const since = Date.now() - WEEK_MS;
  const seen = new Set();
  return list.filter(m => m.poster_path && (m.added_at || 0) >= since && !seen.has(m.poster_path) && seen.add(m.poster_path))
    .sort((a, b) => (b.added_at || 0) - (a.added_at || 0));
};

export const LOBBY_TRANSITIONS = [
  { id: 'fade', label: tr("Fade") }, { id: 'dissolve', label: tr("Dissolve") }, { id: 'wipe-left', label: tr("Wipe left") }, { id: 'wipe-right', label: tr("Wipe right") },
  { id: 'wipe-up', label: tr("Wipe up") }, { id: 'iris', label: tr("Iris") }, { id: 'zoom-through', label: tr("Zoom-through") }, { id: 'blinds', label: tr("Blinds") },
];
export const LOBBY_MOTIONS = [
  { id: 'zoom-in', label: tr("Slow zoom in") }, { id: 'zoom-out', label: tr("Slow zoom out") }, { id: 'pan-left', label: tr("Pan left") }, { id: 'pan-right', label: tr("Pan right") }, { id: 'drift-up', label: tr("Drift up") },
];
const SET_KEY = { tx: 'obsidian_cinema_lobby_tx_set', mv: 'obsidian_cinema_lobby_mv_set' };
const ALL = { tx: LOBBY_TRANSITIONS.map(t => t.id), mv: LOBBY_MOTIONS.map(m => m.id) };
// Which effects the user kept; everything is on until they untick some
export const getLobbySet = (kind) => {
  try { const v = JSON.parse(localStorage.getItem(SET_KEY[kind])); if (Array.isArray(v)) return v.filter(x => ALL[kind].includes(x)); } catch { /* default */ }
  return ALL[kind];
};
export const setLobbySet = (kind, list) => localStorage.setItem(SET_KEY[kind], JSON.stringify(list));
const pickNot = (list, last, fallback) => {
  if (!list.length) return fallback;
  const pool = list.length > 1 ? list.filter(x => x !== last) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};
const TX_MS = 1500;

const bgSrc = (m) => thumbUrl(m.poster_path, 'w185');
const fgSrc = (m) => thumbUrl(m.poster_path, 'original');
// Decode both pictures before a scene starts, so the background never pops in after the poster
const ready = (m) => Promise.race([
  Promise.all([bgSrc(m), fgSrc(m)].map(u => { const im = new Image(); im.src = u; return im.decode().catch(() => {}); })),
  new Promise(r => setTimeout(r, 2500)),
]);

const Scene = ({ layer, speed }) => {
  const src = fgSrc(layer.movie);
  return (
    <div className={'absolute inset-0 flex items-center justify-center bg-black overflow-hidden oc-tx-' + layer.tx} style={{ animationDuration: TX_MS + 'ms' }} data-testid="lobby-scene" data-tx={layer.tx} data-mv={layer.mv}>
      <img src={bgSrc(layer.movie)} alt="" aria-hidden="true" decoding="sync" className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80" />
      <img src={src} alt={layer.movie.title} className={'relative h-[86vh] max-w-[80vw] object-contain rounded-lg shadow-[0_30px_120px_rgba(0,0,0,0.9)] oc-mv-' + layer.mv}
        decoding="sync" style={{ animationDuration: `${speed + 2}s` }} data-testid={layer.top ? 'lobby-poster' : undefined} />
    </div>
  );
};

// Small foyer clock; re-renders only itself, on the minute
const LobbyClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t;
    const tick = () => { setNow(new Date()); t = setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
    t = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="absolute top-6 left-8 z-10 text-white/85 select-none pointer-events-none [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]" data-testid="lobby-clock">
      <p className="text-2xl font-[Outfit] font-semibold tabular-nums tracking-wide leading-none" data-testid="lobby-clock-time">
        {now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
      </p>
      <p className="text-[10px] uppercase tracking-[0.3em] text-white/50 mt-1">{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
    </div>
  );
};

// Full-screen cinema lobby: each poster arrives with a random dissolve, wipe or zoom and drifts slowly while shown
export const LobbyView = ({ movie, comingSoon = false, speed, idle, onWake, onExit }) => {
  const seq = useRef(0);
  const [layers, setLayers] = useState(() => [{ key: 0, movie, tx: 'fade', mv: 'zoom-in', top: true }]);
  useEffect(() => {
    let live = true;
    let t;
    ready(movie).then(() => {
      if (!live) return;
      setLayers(prev => {
        const last = prev[prev.length - 1];
        if (last.movie.id === movie.id) return prev;
        const plain = getLobbyFx() === 'fade';
        seq.current += 1;
        const next = { key: seq.current, movie, top: true, tx: plain ? 'fade' : pickNot(getLobbySet('tx'), last.tx, 'fade'), mv: plain ? 'zoom-in' : pickNot(getLobbySet('mv'), last.mv, 'still') };
        return [{ ...last, top: false }, next];
      });
      t = setTimeout(() => setLayers(prev => prev.slice(-1)), TX_MS + 100);
    });
    return () => { live = false; clearTimeout(t); };
  }, [movie]);
  // Caption follows the scene actually on screen, so it changes together with the picture
  const shown = layers[layers.length - 1].movie;
  const rating = Number(shown.rating);
  return (
    <div className={'oc-lobby fixed inset-0 z-[80] bg-black overflow-hidden' + (idle ? ' cursor-none' : '')}
      onMouseMove={onWake} onClick={(e) => e.stopPropagation()} data-testid="lobby-mode">
      {layers.map(l => <Scene key={l.key} layer={l} speed={speed} />)}
      <LobbyClock />
      {comingSoon && (
        <div key={'cs' + movie.id} className="oc-coming-soon absolute top-8 left-1/2 -translate-x-1/2 z-10 px-8 py-2.5 rounded-md border-2 border-amber-300/80 bg-black/60 text-amber-200 font-[Outfit] font-bold text-2xl tracking-[0.4em] uppercase" data-testid="lobby-coming-soon">
          {tr("Coming Soon")}
        </div>
      )}
      <div key={'b' + shown.id} className="oc-lobby-banner absolute bottom-8 left-10 max-w-[40vw] z-10" data-testid="lobby-banner">
        <p className={'text-[11px] font-bold tracking-[0.35em] uppercase ' + (comingSoon ? 'text-amber-300' : 'text-primary')} data-testid="lobby-banner-label">{comingSoon ? tr("Just added to the collection") : tr("Now Showing")}</p>
        <p className="text-3xl font-bold font-[Outfit] text-white leading-tight mt-1" data-testid="lobby-title">{shown.title}</p>
        <p className="text-sm text-white/70 mt-1 flex items-center gap-2">
          {shown.year && <span>{shown.year}</span>}
          {rating > 0 && <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />{num1(rating)}</span>}
        </p>
      </div>
      <button type="button" onClick={onExit} aria-label={tr("Leave Lobby Mode")}
        className={'absolute top-5 right-5 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-opacity duration-500' + (idle ? ' opacity-0 pointer-events-none' : '')} data-testid="lobby-exit-btn">
        <X className="w-6 h-6 text-white" />
      </button>
    </div>
  );
};
