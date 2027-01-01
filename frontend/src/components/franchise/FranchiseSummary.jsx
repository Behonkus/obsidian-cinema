import { Library, Crown, Ruler, Target } from "lucide-react";
import { tr } from "@/lib/i18n";

const Stat = ({ icon: Icon, tone, label, value, sub, onClick, testid }) => (
  <button type="button" disabled={!onClick} onClick={onClick} className="text-left rounded-lg border border-border bg-secondary/20 px-3 py-2 enabled:hover:bg-secondary/40" data-testid={testid}>
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Icon className={`w-3 h-3 ${tone}`} /> {label}</p>
    <p className="text-sm font-semibold truncate">{value}</p>
    {sub && <p className="text-[11px] text-muted-foreground truncate">{sub}</p>}
  </button>
);

// Headline numbers: franchises owned, complete, longest series, closest to finishing
export const franchiseHighlights = (list) => {
  const longest = [...list].sort((a, b) => b.owned.length - a.owned.length)[0];
  const closest = list.filter((f) => f.known && !f.complete && f.missing.length).sort((a, b) => a.missing.length - b.missing.length || b.ownedCount / b.total - a.ownedCount / a.total)[0];
  return { count: list.length, complete: list.filter((f) => f.complete).length, longest, closest };
};

export const FranchiseSummary = ({ list, onPick }) => {
  const h = franchiseHighlights(list);
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2" data-testid="franchise-summary">
      <Stat icon={Library} tone="text-amber-400" label={tr("Franchises")} value={h.count} testid="franchise-stat-count" />
      <Stat icon={Crown} tone="text-yellow-400" label={tr("Complete")} value={`${h.complete} of ${h.count}`} testid="franchise-stat-complete" />
      <Stat icon={Ruler} tone="text-sky-400" label={tr("Longest series")} value={h.longest ? h.longest.name : "—"} sub={h.longest && `${h.longest.owned.length} owned`} onClick={h.longest && (() => onPick(h.longest.id))} testid="franchise-stat-longest" />
      <Stat icon={Target} tone="text-emerald-400" label={tr("Closest to complete")} value={h.closest ? h.closest.name : "—"} sub={h.closest && `${h.closest.missing.length} to go`} onClick={h.closest && (() => onPick(h.closest.id))} testid="franchise-stat-closest" />
    </div>
  );
};

// Every released part you don't own yet, across all franchises
export const MissingList = ({ list, onPick, limit = 60, sentinel }) => {
  const rows = list.filter((f) => f.missing.length).sort((a, b) => a.missing.length - b.missing.length);
  if (!rows.length) return <p className="text-sm text-muted-foreground py-6 text-center" data-testid="franchise-missing-empty">{tr("Nothing missing. Every franchise checked so far is complete.")}</p>;
  return (
    <div className="space-y-2" data-testid="franchise-missing-list">
      {rows.slice(0, limit).map((f) => (
        <div key={f.id} className="rounded-lg border border-border bg-secondary/20 p-2">
          <button type="button" className="text-sm font-medium hover:text-primary" onClick={() => onPick(f.id)} data-testid={`franchise-missing-open-${f.id}`}>{f.name}</button>
          <span className="text-[11px] text-muted-foreground"> · {tr("{n} missing", { n: f.missing.length })}</span>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {f.missing.map((p) => <span key={p.id} className="text-[11px] rounded-full bg-black/30 border border-border px-2 py-0.5">{p.title} <span className="text-muted-foreground">({(p.release_date || "").slice(0, 4)})</span></span>)}
          </div>
        </div>
      ))}
      {rows.length > limit && <div ref={sentinel} className="h-8" />}
    </div>
  );
};
