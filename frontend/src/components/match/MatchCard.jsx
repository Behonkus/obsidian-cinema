import { useEffect, useState } from "react";
import { ChevronLeft, SkipForward, PenSquare, Search, Lightbulb, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { noMatchReasons, searchQueries, guessYear, findCandidates, folderTitle } from "@/lib/matchHelper";
import { CandidateGrid } from "@/components/match/CandidateGrid";
import { tr } from "@/lib/i18n";

function Reasons({ movie, weak }) {
  const reasons = noMatchReasons(movie);
  return (
    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2" data-testid="match-reasons">
      <p className="text-[11px] uppercase tracking-wider text-amber-300 flex items-center gap-1.5"><Lightbulb className="w-3.5 h-3.5" /> {tr("Why it may not match")}</p>
      {weak && <p className="text-xs"><span className="font-medium">{tr("Possible matches found")}</span><span className="text-muted-foreground"> {tr("— automatic matching wasn't sure enough to choose one. Pick the right one below.")}</span></p>}
      {reasons.map((r) => (
        <p key={r.id} className="text-xs" data-testid={`match-reason-${r.id}`}><span className="font-medium">{r.text}</span><span className="text-muted-foreground"> — {r.tip}</span></p>
      ))}
    </div>
  );
}

export const MatchCard = ({ movie, apiKey, cache, position, total, busy, onPick, onPrev, onSkip, onCustom }) => {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const run = async (custom) => {
    if (!apiKey) return;
    setLoading(true);
    const res = await findCandidates(movie, apiKey, custom).catch(() => []);
    if (!custom) cache.set(movie.id, res);
    setItems(res);
    setLoading(false);
  };
  useEffect(() => {
    setQuery(searchQueries(movie)[0] || movie.title || '');
    setYear(guessYear(movie) ? String(guessYear(movie)) : '');
    if (cache.has(movie.id)) setItems(cache.get(movie.id)); else run();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie.id]);

  const folder = folderTitle(movie);
  const submit = (e) => { e.preventDefault(); if (query.trim()) run({ query: query.trim(), year: parseInt(year, 10) || null }); };
  return (
    <div className="space-y-4" data-testid="match-card">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground tabular-nums" data-testid="match-position">{position} of {total}</p>
          <h3 className="text-xl font-semibold font-[Outfit] truncate" data-testid="match-title">{movie.title || movie.file_name}</h3>
          <p className="text-xs text-muted-foreground truncate" title={movie.file_path}>{movie.file_name}</p>
          {folder && <p className="text-[11px] text-muted-foreground/80 flex items-center gap-1 mt-0.5"><FolderOpen className="w-3 h-3" /> {tr("Folder:")} {folder.title}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={onPrev} disabled={position <= 1} data-testid="match-prev-btn"><ChevronLeft className="w-4 h-4" /></Button>
          <Button variant="outline" size="sm" onClick={onSkip} data-testid="match-skip-btn"><SkipForward className="w-4 h-4 mr-1" />{tr("Skip")}</Button>
          <Button size="sm" onClick={() => onCustom(movie)} data-testid="match-make-custom-btn"><PenSquare className="w-4 h-4 mr-1" />{tr("Make custom entry")}</Button>
        </div>
      </div>
      <Reasons movie={movie} weak={!loading && items.length > 0} />
      {apiKey ? (
        <>
          <form onSubmit={submit} className="flex gap-2">
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Title to search")} className="flex-1" data-testid="match-query-input" />
            <Input value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={tr("Year")} className="w-24" data-testid="match-year-input" />
            <Button type="submit" variant="secondary" data-testid="match-search-btn"><Search className="w-4 h-4 mr-1" />{tr("Search")}</Button>
          </form>
          <CandidateGrid items={items} loading={loading} busy={busy} onPick={(c) => onPick(movie, c)} />
        </>
      ) : <p className="text-sm text-muted-foreground" data-testid="match-no-key">{tr("Add your TMDB API key in Settings to search for matches. You can still make custom entries.")}</p>}
    </div>
  );
};
