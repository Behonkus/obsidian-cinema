import { useMemo, useState } from "react";
import { Tag, Pencil, Trash2, Plus, GitMerge, ArrowLeft, Search, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { genreCounts, genreName, createGenre, renameGenre, removeGenre, addGenreToTitles, GENRE_PALETTE, setGenreColor, useGenreColors, genreColor } from "@/lib/genreStore";
import { tr } from "@/lib/i18n";

const SHOW_MAX = 300;

// Pick titles to give one genre in a single go
const BulkAdd = ({ genre, movies, onApply, onBack }) => {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState(() => new Set());
  const has = (m) => (m.genres || []).some(g => genreName(g).toLowerCase() === genre.toLowerCase());
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return movies.filter(m => !has(m) && (!s || (m.title || '').toLowerCase().includes(s) || String(m.year || '').includes(s)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movies, q, genre]);
  const shown = list.slice(0, SHOW_MAX);
  const toggle = (id) => setPicked(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <div className="space-y-3" data-testid="genre-bulk-add">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onBack} data-testid="genre-bulk-back"><ArrowLeft className="w-4 h-4" /></Button>
        <p className="text-sm">{tr("Add")} <span className="font-semibold text-primary">{genre}</span> {tr("to titles")}</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={tr("Search titles or years")} className="pl-9 h-9" data-testid="genre-bulk-search" />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{list.length.toLocaleString()} titles without this genre{list.length > SHOW_MAX ? ` · showing first ${SHOW_MAX}, search to narrow` : ''}</span>
        <button type="button" className="text-primary hover:underline" onClick={() => setPicked(new Set(shown.map(m => m.id)))} data-testid="genre-bulk-tick-shown">{tr("Tick all shown")}</button>
      </div>
      <div className="max-h-[42vh] overflow-y-auto rounded-lg border border-border divide-y divide-border/50" data-testid="genre-bulk-list">
        {shown.map(m => (
          <label key={m.id} className="flex items-center gap-2.5 px-3 py-1.5 text-sm cursor-pointer hover:bg-secondary/50" data-testid={`genre-bulk-item-${m.id}`}>
            <input type="checkbox" checked={picked.has(m.id)} onChange={() => toggle(m.id)} className="accent-[hsl(var(--primary))]" />
            <span className="flex-1 truncate">{m.title}</span>
            {m.year && <span className="text-xs text-muted-foreground">{m.year}</span>}
          </label>
        ))}
        {!shown.length && <p className="p-4 text-center text-xs text-muted-foreground">{tr("No titles found")}</p>}
      </div>
      <div className="flex justify-end gap-2">
        {picked.size > 0 && <Button variant="ghost" size="sm" onClick={() => setPicked(new Set())} data-testid="genre-bulk-clear">{tr("Clear")}</Button>}
        <Button size="sm" disabled={!picked.size} onClick={() => onApply([...picked])} data-testid="genre-bulk-apply">
          <Plus className="w-3.5 h-3.5 mr-1" /> {tr("Add to")} {picked.size} {picked.size === 1 ? tr("title") : tr("titles")}
        </Button>
      </div>
    </div>
  );
};

const ColorDot = ({ name, color }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" title={tr("Pick a colour")} className="w-4 h-4 rounded-full border border-border shrink-0 transition-transform hover:scale-125" style={{ backgroundColor: color || 'transparent' }} data-testid={`genre-color-btn-${name}`}>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="p-2 w-auto">
      <div className="grid grid-cols-6 gap-1.5">
        {GENRE_PALETTE.map(c => (
          <button key={c} type="button" onClick={() => setGenreColor(name, c)} className={'w-5 h-5 rounded-full transition-transform hover:scale-110 ' + (c === color ? 'ring-2 ring-offset-2 ring-offset-popover ring-foreground' : '')} style={{ backgroundColor: c }} data-testid={`genre-color-${name}-${c}`} />
        ))}
        <button type="button" onClick={() => setGenreColor(name, null)} title={tr("Back to the built-in colour")} className="w-5 h-5 rounded-full border border-dashed border-muted-foreground flex items-center justify-center" data-testid={`genre-color-${name}-none`}><X className="w-3 h-3 text-muted-foreground" /></button>
      </div>
    </DropdownMenuContent>
  </DropdownMenu>
);

const GenreRow = ({ name, count, color, others, onRename, onMerge, onRemove, onBulk }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(name);
  const [confirm, setConfirm] = useState(false);
  const clash = others.find(o => o.toLowerCase() === val.trim().toLowerCase());
  const save = () => { if (val.trim() && val.trim() !== name) onRename(clash || val.trim()); setEditing(false); };
  if (editing) return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/40" data-testid={`genre-row-${name}`}>
      <Input autoFocus value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }} className="h-8 text-sm" data-testid={`genre-rename-input-${name}`} />
      <Button size="sm" className="h-8" onClick={save} data-testid={`genre-rename-save-${name}`}>{clash ? `Merge into ${clash}` : 'Save'}</Button>
      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditing(false)}><X className="w-4 h-4" /></Button>
    </div>
  );
  return (
    <div className="group flex items-center gap-2 px-3 py-1.5 hover:bg-secondary/40 transition-colors" data-testid={`genre-row-${name}`}>
      <ColorDot name={name} color={color} />
      <span className="flex-1 text-sm truncate" style={color ? { color } : undefined}>{name}</span>
      <span className="text-xs text-muted-foreground tabular-nums w-14 text-right" data-testid={`genre-count-${name}`}>{count.toLocaleString()} {count === 1 ? tr("title") : tr("titles")}</span>
      {confirm ? (
        <span className="flex items-center gap-1 text-xs">
          <span className="text-destructive">{tr("Remove")}{count ? ` from ${count}` : ''}?</span>
          <Button variant="destructive" size="sm" className="h-7 px-2" onClick={() => { setConfirm(false); onRemove(); }} data-testid={`genre-remove-confirm-${name}`}><Check className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setConfirm(false)}><X className="w-3.5 h-3.5" /></Button>
        </span>
      ) : (
        <span className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={tr("Add to titles")} onClick={onBulk} data-testid={`genre-bulk-btn-${name}`}><Plus className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={tr("Rename")} onClick={() => { setVal(name); setEditing(true); }} data-testid={`genre-rename-btn-${name}`}><Pencil className="w-3.5 h-3.5" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={tr("Merge into another genre")} data-testid={`genre-merge-btn-${name}`}><GitMerge className="w-3.5 h-3.5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto w-48">
              <DropdownMenuLabel className="text-xs">{tr("Merge \"")}{name}" into…</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {others.map(o => <DropdownMenuItem key={o} onSelect={() => onMerge(o)} data-testid={`genre-merge-into-${name}-${o}`}>{o}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive/80 hover:text-destructive" title={tr("Remove from all titles")} onClick={() => setConfirm(true)} data-testid={`genre-remove-btn-${name}`}><Trash2 className="w-3.5 h-3.5" /></Button>
        </span>
      )}
    </div>
  );
};

// Create, rename, merge and remove genres across the whole library
export const GenreManager = ({ open, onOpenChange, movies, setMovies }) => {
  const [newName, setNewName] = useState('');
  const [bulkFor, setBulkFor] = useState(null);
  const [rev, setRev] = useState(0);
  const colors = useGenreColors();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => (open ? genreCounts(movies) : []), [open, movies, rev]);
  const names = rows.map(r => r[0]);
  const commit = (next, msg) => { setMovies(next); setRev(r => r + 1); toast.success(msg); };
  const add = () => {
    const n = newName.trim();
    if (!n) return;
    if (names.some(x => x.toLowerCase() === n.toLowerCase())) { toast.info(tr("\"{v0}\" already exists", { v0: n })); return; }
    createGenre(n); setRev(r => r + 1); setNewName('');
    toast.success(tr("Added \"{v0}\" — it now appears in every title's genre list", { v0: n }));
  };
  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) setBulkFor(null); onOpenChange(v); }}>
      <DialogContent className="max-w-lg" data-testid="genre-manager">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> {tr("Manage genres")}</DialogTitle>
          <DialogDescription>{tr("Changes apply to every title and are kept when details are refreshed from TMDB. Click a dot to change a genre's colour.")}</DialogDescription>
        </DialogHeader>
        {bulkFor ? (
          <BulkAdd genre={bulkFor} movies={movies} onBack={() => setBulkFor(null)}
            onApply={(ids) => { commit(addGenreToTitles(movies, bulkFor, ids), `Added "${bulkFor}" to ${ids.length} ${ids.length === 1 ? tr("title") : tr("titles")}`); setBulkFor(null); }} />
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add(); }} placeholder={tr("New genre, e.g. Christmas or Anime")} className="h-9" data-testid="genre-new-input" />
              <Button size="sm" className="h-9" onClick={add} disabled={!newName.trim()} data-testid="genre-new-btn"><Plus className="w-3.5 h-3.5 mr-1" /> {tr("Add genre")}</Button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto rounded-lg border border-border divide-y divide-border/50" data-testid="genre-list">
              {rows.map(([n, c]) => (
                <GenreRow key={n + rev} name={n} count={c} color={genreColor(n, colors)} others={names.filter(x => x !== n)}
                  onRename={(to) => commit(renameGenre(movies, n, to), names.includes(to) ? `Merged "${n}" into "${to}"` : `Renamed "${n}" to "${to}"`)}
                  onMerge={(to) => commit(renameGenre(movies, n, to), `Merged "${n}" into "${to}"`)}
                  onRemove={() => commit(removeGenre(movies, n), `Removed "${n}"${c ? ` from ${c} ${c === 1 ? tr("title") : tr("titles")}` : ''}`)}
                  onBulk={() => setBulkFor(n)} />
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
