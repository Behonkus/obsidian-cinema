import { useState, useMemo } from "react";
import { Layers, Play, Scissors, Search, X, Tv, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { partsOf, partLabel, partSection, isMultiPart } from "@/lib/multiPart";
import { tr } from "@/lib/i18n";

// Pick which part to play
export function PartsPlayDialog({ movie, onClose, onPlayPart }) {
  return (
    <Dialog open={!!movie} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md" data-testid="parts-play-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />{movie?.title}</DialogTitle>
          <DialogDescription>{tr("Choose a part to play")}</DialogDescription>
        </DialogHeader>
        {movie && <PartsList movie={movie} onPlayPart={(p) => { onPlayPart(movie, p); onClose(); }} />}
      </DialogContent>
    </Dialog>
  );
}

// List of parts with play buttons (used in the play picker and the movie details)
function PartRow({ part, index, onPlayPart, label }) {
  const p = part;
  return (
    <div className="flex items-center gap-2 p-2 rounded-md bg-secondary/40 hover:bg-secondary/70 transition-colors" title={p.episode?.overview || p.file_path}>
      {p.episode?.still && <img src={p.episode.still} alt="" className="w-16 h-9 rounded object-cover shrink-0" loading="lazy" />}
      <span className="text-xs font-semibold text-primary min-w-[3.5rem] whitespace-nowrap shrink-0">{label || partLabel(p, index)}</span>
      <div className="flex-1 min-w-0">
        {p.episode?.name && <p className="text-xs font-medium truncate" data-testid={`part-episode-name-${index}`}>{p.episode.name}{p.episode.runtime ? <span className="text-muted-foreground font-normal"> · {p.episode.runtime} min</span> : null}</p>}
        <p className={'truncate text-muted-foreground ' + (p.episode?.name ? 'text-[10px]' : 'text-xs')} title={p.file_path}>{p.file_name}</p>
      </div>
      <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => onPlayPart(p)} data-testid={`play-part-${index}`}>
        <Play className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}

// Group parts into Season N / Specials / Extras sections (in part order)
function useSections(parts) {
  return useMemo(() => {
    const list = [];
    const byName = {};
    parts.forEach((p, i) => {
      const name = partSection(p) || 'Parts';
      if (!byName[name]) { byName[name] = { name, items: [] }; list.push(byName[name]); }
      byName[name].items.push({ part: p, index: i });
    });
    // Movie + Extras: the movie file itself is the Feature
    if (byName.Parts && byName.Extras && !list.some(sec => sec.name.startsWith('Season') || sec.name === 'Specials')) {
      byName.Parts.name = 'Feature';
    }
    return list;
  }, [parts]);
}

export function PartsList({ movie, onPlayPart, onSplit, onSeriesInfo, seriesLoading }) {
  const parts = partsOf(movie);
  const sections = useSections(parts);
  const [open, setOpen] = useState({});
  const firstName = sections[0]?.name;
  const isSectionOpen = (name) => (open[name] !== undefined ? open[name] : name === firstName);
  const grouped = sections.length > 1;
  return (
    <div className="space-y-1.5" data-testid="parts-list">
      <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
        {!grouped && parts.map((p, i) => <PartRow key={p.file_path} part={p} index={i} onPlayPart={onPlayPart} />)}
        {grouped && sections.map(sec => {
          const slug = sec.name.toLowerCase().replace(/\s+/g, '-');
          const isOpen = isSectionOpen(sec.name);
          return (
            <div key={sec.name} data-testid={`parts-section-${slug}`}>
              <button
                type="button"
                className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold hover:bg-secondary/60 transition-colors"
                onClick={() => setOpen(o => ({ ...o, [sec.name]: !isOpen }))}
                data-testid={`parts-section-toggle-${slug}`}
              >
                {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-primary" /> : <ChevronRight className="w-3.5 h-3.5 text-primary" />}
                <span className="flex-1 text-left">{sec.name}</span>
                <span className="text-[10px] font-normal text-muted-foreground">{sec.items.length}</span>
              </button>
              {isOpen && (
                <div className="space-y-1 pl-2 pb-1">
                  {sec.items.map(it => <PartRow key={it.part.file_path} part={it.part} index={it.index} onPlayPart={onPlayPart} label={sec.name === 'Feature' && sec.items.length === 1 ? 'Feature' : null} />)}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {onSeriesInfo && (
        <Button size="sm" variant="outline" className="h-7 text-xs w-full" onClick={onSeriesInfo} disabled={seriesLoading} data-testid="series-info-btn">
          <Tv className="w-3 h-3 mr-1.5" /> {seriesLoading ? 'Looking up series…' : (movie.media_type === 'tv' ? tr("Refresh series & episode info") : tr("Get series & episode info"))}
        </Button>
      )}
      {onSplit && (
        <Button size="sm" variant="outline" className="h-7 text-xs w-full" onClick={onSplit} data-testid="split-parts-btn">
          <Scissors className="w-3 h-3 mr-1.5" /> {tr("Split into separate cards")}
        </Button>
      )}
    </div>
  );
}

function SuggestionGroup({ group, checked, onToggle, onDismiss }) {
  return (
    <div className="p-3 rounded-lg border border-border bg-secondary/20" data-testid={`multipart-group-${group.key}`}>
      <div className="flex items-center gap-2">
        <Checkbox checked={checked} onCheckedChange={onToggle} data-testid="multipart-group-checkbox" />
        <span className="text-sm font-medium flex-1 truncate">{group.title}</span>
        <span className="text-[10px] text-muted-foreground">{group.show || group.movieExtras ? group.members.reduce((t, m) => t + partsOf(m).length, 0) + (group.show ? ' files · whole show' : ' files · movie + extras') : group.members.length + ' parts'}</span>
        <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={onDismiss} data-testid="multipart-dismiss-btn">{tr("Not multi-part")}</Button>
      </div>
      <div className="mt-1.5 pl-6 space-y-0.5">
        {group.members.map(m => (
          <p key={m.id} className="text-[11px] text-muted-foreground truncate" title={m.file_path}>
            {(group.show || group.movieExtras) && partSection(partsOf(m)[0]) ? <span className="text-primary/80">{partSection(partsOf(m)[0])}: </span> : null}
            {isMultiPart(m) ? m.title + ' (' + m.parts.length + ' parts)' : m.file_name}
          </p>
        ))}
      </div>
    </div>
  );
}

// Auto-detected groups for the user to approve
export function MultiPartSuggestDialog({ open, onOpenChange, groups, onMerge, onDismiss, heading }) {
  const [unchecked, setUnchecked] = useState({});
  const selected = groups.filter(g => !unchecked[g.key]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="multipart-suggest-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />{heading || "Multi-Part Titles Found"}</DialogTitle>
          <DialogDescription>
            {tr("These files look like parts of the same title (numbered Part / CD / Episode in one folder, or a show's Season and Extras folders). Merged parts share one card and count as one movie. No files are moved or changed, and you can split them again anytime.")}
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
          {groups.map(g => (
            <SuggestionGroup key={g.key} group={g} checked={!unchecked[g.key]}
              onToggle={() => setUnchecked(u => ({ ...u, [g.key]: !u[g.key] }))}
              onDismiss={() => onDismiss(g)} />
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{tr("Close")}</Button>
          <Button disabled={selected.length === 0} onClick={() => onMerge(selected)} data-testid="multipart-merge-selected-btn">
            Merge {selected.length} {selected.length === 1 ? tr("title") : tr("titles")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Merge other cards into this one, or this card into another one
export function MergePickerDialog({ movie, movies, onClose, onMerge }) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState({});
  const [mode, setMode] = useState('into-this');
  const [targetId, setTargetId] = useState(null);
  const intoOther = mode === 'into-other';
  const results = useMemo(() => {
    if (!movie) return [];
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return movies.filter(m => m.id !== movie.id && ((m.title || '').toLowerCase().includes(q) || (m.file_name || '').toLowerCase().includes(q))).slice(0, 50);
  }, [movie, movies, query]);
  const pickedIds = Object.keys(picked).filter(k => picked[k]);
  const target = intoOther && targetId ? movies.find(m => m.id === targetId) : null;
  const reset = () => { setPicked({}); setQuery(''); setTargetId(null); setMode('into-this'); };
  const close = () => { onClose(); reset(); };
  const switchMode = (m) => { setMode(m); setPicked({}); setTargetId(null); };
  const confirm = () => {
    if (intoOther) onMerge(target, [movie.id]); else onMerge(movie, pickedIds);
    reset();
  };
  const tab = (m, label) => (
    <button type="button" onClick={() => switchMode(m)} data-testid={`merge-mode-${m}`}
      className={'flex-1 h-8 rounded-md text-xs font-medium transition-colors ' + (mode === m ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-secondary/60')}>{label}</button>
  );
  return (
    <Dialog open={!!movie} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-w-lg" data-testid="merge-picker-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />{intoOther ? `Merge "${movie?.title}" into another card` : `Merge parts into "${movie?.title}"`}</DialogTitle>
          <DialogDescription>
            {intoOther ? 'Search for the card this one belongs to and pick it. This card becomes one of its parts and keeps that card\'s poster and details.'
              : 'Search for the other parts and tick them. They will become parts of this card.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-1 p-1 rounded-lg bg-secondary/30" data-testid="merge-mode-tabs">
          {tab('into-this', 'Merge others into this card')}
          {tab('into-other', 'Merge this card into another')}
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Type a title or file name...")} className="pl-8" data-testid="merge-picker-search" />
          {query && <button className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setQuery('')}><X className="w-4 h-4 text-muted-foreground" /></button>}
        </div>
        <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
          {results.map(m => {
            const on = intoOther ? targetId === m.id : !!picked[m.id];
            const toggle = () => (intoOther ? setTargetId(on ? null : m.id) : setPicked(p => ({ ...p, [m.id]: !p[m.id] })));
            return (
              <label key={m.id} className={'flex items-center gap-2 p-2 rounded-md hover:bg-secondary/50 cursor-pointer ' + (on && intoOther ? 'bg-primary/10' : '')} data-testid={`merge-pick-${m.id}`}>
                {intoOther
                  ? <input type="radio" name="merge-target" checked={on} onChange={toggle} className="accent-[hsl(var(--primary))]" />
                  : <Checkbox checked={on} onCheckedChange={toggle} />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm truncate">{m.title}{m.year ? ' (' + m.year + ')' : ''}{isMultiPart(m) ? ' — ' + m.parts.length + ' parts' : ''}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{m.file_name}</p>
                </div>
              </label>
            );
          })}
          {query.trim().length >= 2 && results.length === 0 && <p className="text-xs text-muted-foreground p-2">{tr("No matching cards")}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close}>{tr("Cancel")}</Button>
          <Button disabled={intoOther ? !target : pickedIds.length === 0} onClick={confirm} data-testid="merge-picker-confirm-btn">
            {intoOther ? (target ? `Merge into "${target.title}"` : 'Pick a card') : `Merge ${pickedIds.length > 0 ? pickedIds.length + ' ' : ''}into this card`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
