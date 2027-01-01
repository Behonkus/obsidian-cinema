import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Library, Crown, Ruler, Target, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CountUp } from "@/components/CountUp";
import { groupFranchises, franchiseStatus, readFranchiseCache, formatBinge } from "@/lib/franchises";
import { franchiseHighlights } from "./FranchiseSummary";
import { tr } from "@/lib/i18n";

const Row = ({ icon: Icon, tone, label, children }) => (
  <div className="flex items-center gap-2 text-xs">
    <Icon className={`w-3.5 h-3.5 shrink-0 ${tone}`} />
    <span className="text-muted-foreground w-36 shrink-0">{label}</span>
    <span className="font-medium truncate">{children}</span>
  </div>
);

// Stats card: franchises owned, complete, longest, closest to finishing and the biggest series binge
export const FranchiseStatsCard = ({ movies }) => {
  const navigate = useNavigate();
  const list = useMemo(() => { const cache = readFranchiseCache(); return [...groupFranchises(movies).values()].map((f) => franchiseStatus(f, cache[f.id] || null)); }, [movies]);
  if (!list.length) return null;
  const h = franchiseHighlights(list);
  const binge = [...list].sort((a, b) => b.minutes - a.minutes)[0];
  return (
    <Card className="h-full" data-testid="franchise-stats-card">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium flex items-center gap-2"><Library className="w-4 h-4 text-amber-400" /> {tr("Franchises")}</span>
          <button type="button" onClick={() => navigate("/?qf=franchises")} className="text-[11px] text-primary hover:underline" data-testid="franchise-stats-open">{tr("Open Franchise Vault")}</button>
        </div>
        <div className="flex gap-6">
          <div><p className="text-2xl font-bold"><CountUp end={h.count} /></p><p className="text-[11px] text-muted-foreground">franchises</p></div>
          <div><p className="text-2xl font-bold text-amber-400"><CountUp end={h.complete} /></p><p className="text-[11px] text-muted-foreground">complete</p></div>
          <div><p className="text-2xl font-bold"><CountUp end={list.reduce((n, f) => n + f.missing.length, 0)} /></p><p className="text-[11px] text-muted-foreground">{tr("parts missing")}</p></div>
        </div>
        <div className="space-y-1.5">
          {h.longest && <Row icon={Ruler} tone="text-sky-400" label={tr("Longest series")}>{h.longest.name} ({h.longest.owned.length})</Row>}
          {h.closest && <Row icon={Target} tone="text-emerald-400" label={tr("Closest to complete")}>{h.closest.name} · {tr("{n} to go", { n: h.closest.missing.length })}</Row>}
          {binge && binge.minutes > 0 && <Row icon={Clock} tone="text-primary" label={tr("Biggest franchise binge")}>{binge.name} · {formatBinge(binge.minutes)}</Row>}
          {h.complete > 0 && <Row icon={Crown} tone="text-yellow-400" label={tr("Completed")}>{list.filter((f) => f.complete).map((f) => f.name).slice(0, 3).join(", ")}{h.complete > 3 ? "…" : ""}</Row>}
        </div>
      </CardContent>
    </Card>
  );
};
