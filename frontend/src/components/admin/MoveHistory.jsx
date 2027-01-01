import { ArrowRight } from "lucide-react";

const BY = { website: "Buyer, on the website", app: "Buyer, in the app", admin: "You (admin)", deactivate: "Buyer deactivated it", earlier: "Before move history started" };
const short = (id) => (id ? `${id.substring(0, 10)}…` : "no computer");

// Licence moves, newest first; older moves only left a retired-computer record
export const MoveHistory = ({ licence }) => {
  const logged = licence.move_history || [];
  const older = (licence.retired_machines || [])
    .filter((r) => !logged.some((m) => m.from === r.machine_id && m.at === r.retired_at))
    .map((r) => ({ from: r.machine_id, to: null, at: r.retired_at, by: "earlier" }));
  const moves = [...logged, ...older].sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  if (!moves.length) return <div className="text-muted-foreground/60 italic" data-testid={`move-history-empty-${licence.license_key}`}>Never moved</div>;
  return (
    <div className="space-y-1 pt-1" data-testid={`move-history-${licence.license_key}`}>
      <div className="text-muted-foreground font-medium">Move history ({moves.length})</div>
      {moves.map((m, i) => (
        <div key={i} className="flex flex-wrap items-center gap-1.5 text-muted-foreground" data-testid={`move-history-row-${i}`}>
          <span className="tabular-nums text-foreground/80">{m.at ? new Date(m.at).toLocaleString() : "—"}</span>
          <span className="font-mono">{short(m.from)}</span>
          {m.by !== "earlier" && <><ArrowRight className="w-3 h-3" /><span className="font-mono">{short(m.to)}</span></>}
          <span className="text-muted-foreground/70">· {BY[m.by] || m.by}</span>
        </div>
      ))}
    </div>
  );
};
