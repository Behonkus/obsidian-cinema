import { Loader2, Check, Tv, Film } from "lucide-react";
import { scoreLabel } from "@/lib/matchHelper";
import { tr } from "@/lib/i18n";

const TONE = { 'Very likely': 'bg-emerald-500/20 text-emerald-300', Possible: 'bg-amber-500/20 text-amber-300', 'Long shot': 'bg-secondary text-muted-foreground' };

function Candidate({ c, busy, onPick, i }) {
  const label = scoreLabel(c.score);
  return (
    <button type="button" onClick={() => onPick(c)} disabled={!!busy}
      className="oc-spot group text-left rounded-xl border border-border/70 bg-secondary/30 overflow-hidden hover:border-primary/70 hover:-translate-y-0.5 transition-[transform,border-color] duration-200 disabled:opacity-50"
      style={{ animationDelay: `${i * 40}ms` }} data-testid={`match-candidate-${i}`}>
      <div className="relative aspect-[2/3] bg-black/60">
        {c.poster ? <img src={c.poster} alt={c.name} loading="lazy" className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-[11px] text-muted-foreground p-2 text-center">{c.name}</div>}
        <span className={'absolute top-1.5 left-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full backdrop-blur ' + TONE[label]}>{label}</span>
        <span className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60">{c.media_type === 'tv' ? <Tv className="w-3 h-3" /> : <Film className="w-3 h-3" />}</span>
        <span className="absolute inset-x-0 bottom-0 py-1.5 text-center text-xs font-semibold bg-primary text-primary-foreground translate-y-full group-hover:translate-y-0 transition-transform">
          {busy === c.id ? <Loader2 className="w-3.5 h-3.5 inline animate-spin" /> : <><Check className="w-3.5 h-3.5 inline mr-1" />{tr("This one")}</>}
        </span>
      </div>
      <div className="p-2">
        <p className="text-xs font-semibold leading-tight line-clamp-2">{c.name}</p>
        <p className="text-[11px] text-muted-foreground">{c.year || 'Year unknown'}{c.media_type === 'tv' ? ' · Series' : ''}</p>
        {c.overview && <p className="text-[10px] text-muted-foreground/80 mt-1 line-clamp-3 leading-snug">{c.overview}</p>}
      </div>
    </button>
  );
}

export const CandidateGrid = ({ items, loading, busy, onPick }) => {
  if (loading) return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground py-10 justify-center" data-testid="match-searching">
      <Loader2 className="w-4 h-4 animate-spin" /> {tr("Searching several spellings…")}
    </div>
  );
  if (!items.length) return (
    <p className="text-sm text-muted-foreground py-8 text-center" data-testid="match-no-candidates">
      {tr("Nothing found. Try another spelling or the original title, or make it a custom entry.")}
    </p>
  );
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3" data-testid="match-candidates">
      {items.map((c, i) => <Candidate key={c.media_type + c.id} c={c} i={i} busy={busy} onPick={onPick} />)}
    </div>
  );
};
