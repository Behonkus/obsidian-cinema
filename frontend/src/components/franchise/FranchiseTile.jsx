import { Check, Crown } from "lucide-react";
import { tr } from "@/lib/i18n";

// Ring that fills as more of the franchise is owned; gold when complete
export const ProgressRing = ({ owned, total, complete, size = 40 }) => {
  const r = (size - 5) / 2, c = 2 * Math.PI * r, pct = total ? Math.min(1, owned / total) : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} data-testid="franchise-ring">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="3" className="text-white/10" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="3" strokeLinecap="round" stroke={complete ? "#fbbf24" : "hsl(var(--primary))"}
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.2,0.8,0.2,1)" }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold">
        {complete ? <Check className="w-4 h-4 text-amber-400" /> : `${owned}/${total}`}
      </span>
    </div>
  );
};

// Fanned stack of up to three posters with name, count and completion badge
export const FranchiseTile = ({ f, onClick, index }) => {
  const posters = [...f.owned.map((m) => m.poster_path), f.poster].filter(Boolean).slice(0, 3);
  return (
    <button type="button" onClick={onClick} className="oc-fr-tile group text-left rounded-xl border border-border bg-secondary/20 hover:bg-secondary/40 p-3"
      style={{ animationDelay: Math.min(index, 20) * 30 + "ms" }} data-testid={`franchise-tile-${f.id}`}>
      <div className="relative h-36 mb-3">
        {posters.map((p, i) => (
          <img key={i} src={p} alt="" loading="lazy" className="oc-fr-poster absolute top-0 h-36 aspect-[2/3] object-cover rounded-md shadow-lg ring-1 ring-black/40"
            style={{ left: `calc(50% - 3rem + ${(i - (posters.length - 1) / 2) * 26}px)`, zIndex: 3 - i, "--fan": `${(i - (posters.length - 1) / 2) * 6}deg` }} />
        ))}
        {f.complete && (
          <span className="absolute -top-1 -right-1 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 text-black text-[10px] font-bold px-2 py-0.5 shadow-[0_0_12px_rgba(251,191,36,0.6)]" data-testid={`franchise-complete-${f.id}`}>
            <Crown className="w-3 h-3" /> {tr("Complete")}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <ProgressRing owned={f.ownedCount} total={f.total} complete={f.complete} />
        <div className="min-w-0">
          <p className="text-sm font-medium truncate group-hover:text-primary">{f.name}</p>
          <p className="text-[11px] text-muted-foreground">{f.known ? tr("{a} of {b} owned", { a: f.ownedCount, b: f.total }) : tr("{n} owned", { n: f.owned.length })}{f.upcoming.length ? ` · ${tr("{n} coming", { n: f.upcoming.length })}` : ""}</p>
        </div>
      </div>
    </button>
  );
};
