import { useMemo, useState } from "react";
import { Tv, Shuffle, Heart, Film, Layers, FolderHeart, Tag, Sparkles } from "lucide-react";
import { getLobbyFx, setLobbyFx, getComingSoonOn, setComingSoonOn, recentlyAdded, LOBBY_TRANSITIONS, LOBBY_MOTIONS, getLobbySet, setLobbySet } from "@/components/LobbyView";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SPEEDS, getSlideshowSpeed, setSlideshowSpeed } from "@/components/SlideshowControls";
import { tr, tg } from "@/lib/i18n";

const genreName = (g) => (typeof g === 'object' && g?.name ? g.name : String(g));

// One poster per title (TV episodes share a poster)
export const uniquePosters = (list) => {
  const seen = new Set();
  return list.filter(m => m.poster_path && !seen.has(m.poster_path) && seen.add(m.poster_path));
};

function buildPlaylists(movies, favorites, collections, currentView) {
  const favSet = new Set(favorites);
  const byGenre = new Map();
  for (const m of movies) for (const g of m.genres || []) {
    const n = genreName(g);
    if (!byGenre.has(n)) byGenre.set(n, []);
    byGenre.get(n).push(m);
  }
  const quick = [
    currentView && { id: 'view', label: tr("Current view"), icon: Layers, items: uniquePosters(currentView) },
    { id: 'all', label: tr("All titles"), icon: Film, items: uniquePosters(movies) },
    { id: 'fav', label: tr("Favourites"), icon: Heart, items: uniquePosters(movies.filter(m => favSet.has(m.id))) },
  ].filter(Boolean);
  const cols = collections.map(c => {
    const ids = new Set(c.movie_ids);
    return { id: 'col:' + c.id, label: c.name, icon: FolderHeart, items: uniquePosters(movies.filter(m => ids.has(m.id))) };
  });
  const genres = [...byGenre.entries()].sort((a, b) => b[1].length - a[1].length)
    .map(([n, items]) => ({ id: 'genre:' + n, label: tg(n), icon: Tag, items: uniquePosters(items) }));
  return { quick, cols, genres };
}

const Chip = ({ p, on, onPick }) => (
  <button type="button" onClick={() => onPick(p.id)} disabled={!p.items.length} aria-pressed={on}
    className={'flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium transition-colors disabled:opacity-40 ' + (on ? 'bg-primary border-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/50')}
    data-testid={`lobby-playlist-${p.id.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`}>
    <p.icon className="w-3.5 h-3.5" />{p.label}<span className="opacity-60">{p.items.length.toLocaleString()}</span>
  </button>
);

const Group = ({ title, list, sel, onPick }) => list.length > 0 && (
  <div className="space-y-2">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
    <div className="flex flex-wrap gap-1.5">{list.map(p => <Chip key={p.id} p={p} on={sel === p.id} onPick={onPick} />)}</div>
  </div>
);

const FxRow = ({ title, hint, items, on, onToggle, kind }) => (
  <div>
    <p className="text-[11px] font-medium text-muted-foreground mb-1">{title}{hint && <span className="ml-2 text-amber-400/90">{hint}</span>}</p>
    <div className="flex flex-wrap gap-1.5">
      {items.map(t => (
        <button key={t.id} type="button" onClick={() => onToggle(t.id)} aria-pressed={on.includes(t.id)}
          className={'h-6 px-2.5 rounded-full border text-[11px] font-medium transition-colors ' + (on.includes(t.id) ? 'bg-primary/15 border-primary/60 text-foreground' : 'border-border text-muted-foreground/70 line-through decoration-muted-foreground/40 hover:text-foreground')}
          data-testid={`lobby-fx-${kind}-${t.id}`}>{t.label}</button>
      ))}
    </div>
  </div>
);

export const LobbyPicker = ({ open, onOpenChange, movies, favorites, collections, currentView, onStart }) => {
  const lists = useMemo(() => (open ? buildPlaylists(movies, favorites, collections, currentView) : null), [open, movies, favorites, collections, currentView]);
  const [sel, setSel] = useState(null);
  const [shuffle, setShuffle] = useState(false);
  const [speed, setSpeed] = useState(getSlideshowSpeed);
  const [fxMode, setFxMode] = useState(getLobbyFx);
  const pickFx = (v) => { setFxMode(v); setLobbyFx(v); };
  const [coming, setComing] = useState(getComingSoonOn);
  const [fxSets, setFxSets] = useState(() => ({ tx: getLobbySet('tx'), mv: getLobbySet('mv') }));
  const toggleFx = (kind, id) => setFxSets(prev => {
    const list = prev[kind].includes(id) ? prev[kind].filter(x => x !== id) : [...prev[kind], id];
    setLobbySet(kind, list);
    return { ...prev, [kind]: list };
  });
  const recentCount = useMemo(() => (open ? recentlyAdded(movies).length : 0), [open, movies]);
  if (!lists) return null;
  const all = [...lists.quick, ...lists.cols, ...lists.genres];
  const chosen = all.find(p => p.id === sel) || lists.quick.find(p => p.items.length) || lists.quick[0];
  const start = () => { setSlideshowSpeed(speed); onStart({ movies: chosen.items, shuffle, speed }); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" data-testid="lobby-picker">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Tv className="w-5 h-5 text-primary" /> {tr("Lobby Mode")}</DialogTitle>
          <DialogDescription>{tr("Pick what tonight's lobby display shows. It plays full screen; press Esc to leave.")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
          <Group title={tr("Playlist")} list={lists.quick} sel={chosen.id} onPick={setSel} />
          <Group title={tr("Collections")} list={lists.cols} sel={chosen.id} onPick={setSel} />
          <Group title={tr("Genres")} list={lists.genres} sel={chosen.id} onPick={setSel} />
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
          <button type="button" onClick={() => setShuffle(s => !s)} aria-pressed={shuffle}
            className={'flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium transition-colors ' + (shuffle ? 'bg-foreground text-background border-foreground' : 'border-border text-muted-foreground hover:text-foreground')}
            data-testid="lobby-picker-shuffle"><Shuffle className="w-3.5 h-3.5" /> {tr("Shuffle")}</button>
          <div className="flex items-center rounded-full border border-border p-0.5" role="group" aria-label={tr("Seconds per poster")}>
            {SPEEDS.map(s => (
              <button key={s} type="button" onClick={() => setSpeed(s)} aria-pressed={speed === s}
                className={'h-7 px-3 rounded-full text-xs font-medium transition-colors ' + (speed === s ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}
                data-testid={`lobby-picker-speed-${s}`}>{tr('{n}s', { n: s })}</button>
            ))}
          </div>
          <div className="flex items-center rounded-full border border-border p-0.5" role="group" aria-label={tr("Poster transitions")} title={tr("How each poster arrives")}>
            {[{ id: 'random', label: tr("Random effects"), icon: Sparkles }, { id: 'fade', label: tr("Simple fade") }].map(o => (
              <button key={o.id} type="button" onClick={() => pickFx(o.id)} aria-pressed={fxMode === o.id}
                className={'h-7 px-3 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ' + (fxMode === o.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}
                data-testid={`lobby-picker-fx-${o.id}`}>{o.icon && <o.icon className="w-3 h-3" />}{o.label}</button>
            ))}
          </div>
          <button type="button" onClick={() => { setComingSoonOn(!coming); setComing(!coming); }} aria-pressed={coming} disabled={!recentCount}
            title={recentCount ? tr('Mix in a "Coming Soon" card for the {n} titles added this week, after every three posters', { n: recentCount }) : tr('Nothing added in the last 7 days')}
            className={'flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium transition-colors disabled:opacity-40 ' + (coming && recentCount ? 'bg-amber-300 text-black border-amber-300' : 'border-border text-muted-foreground hover:text-foreground')}
            data-testid="lobby-picker-coming-soon">{tr("Coming Soon")}{recentCount > 0 && <span className="opacity-60">{recentCount}</span>}</button>
          <Button className="ml-auto" onClick={start} disabled={!chosen.items.length} data-testid="lobby-picker-start">
            <Tv className="w-4 h-4 mr-2" /> {tr("Start · {n} posters", { n: chosen.items.length.toLocaleString() })}
          </Button>
        </div>
        {fxMode === 'random' && (
          <div className="space-y-2 pt-2 border-t border-border oc-chip-in" data-testid="lobby-fx-picker">
            <FxRow title={tr("Arrivals")} hint={fxSets.tx.length ? null : tr('None ticked: posters will simply fade in')} items={LOBBY_TRANSITIONS} on={fxSets.tx} onToggle={(id) => toggleFx('tx', id)} kind="tx" />
            <FxRow title={tr("While on screen")} hint={fxSets.mv.length ? null : tr('None ticked: posters will stay still')} items={LOBBY_MOTIONS} on={fxSets.mv} onToggle={(id) => toggleFx('mv', id)} kind="mv" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
