import { useState } from "react";
import { HardDrive, RefreshCw, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { tr, trn } from "@/lib/i18n";
import { driveLabel } from "@/lib/driveRoots";

const short = (r) => (/^[A-Z]:\\$/.test(r) ? r.slice(0, 2) : r.replace(/\\$/, ""));
const idOf = (r) => r.replace(/[^a-zA-Z0-9]/g, "");

// Library toolbar chip: which drives are unplugged and how many cards wait on each
export const DriveReconnectHint = ({ byDrive, names, active, onShowAll, onCheck }) => {
  const [checking, setChecking] = useState(false);
  const roots = Object.keys(byDrive).sort();
  if (!roots.length) return null;
  const total = roots.reduce((n, r) => n + byDrive[r].length, 0);
  const letters = roots.length <= 3 ? roots.map(short).join(", ") : tr("{n} drives", { n: roots.length });
  const check = async () => { setChecking(true); try { await onCheck(); } finally { setChecking(false); } };
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button"
          className={"oc-chip-in h-7 px-2.5 rounded-full text-[11px] flex items-center gap-1.5 transition-colors " + (active ? "bg-amber-500 text-black" : "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25")}
          data-testid="offline-drives-chip">
          <HardDrive className="w-3 h-3" />
          <span data-testid="offline-drives-chip-text">{tr("Not connected:")} {letters} · {total.toLocaleString()}</span>
          {active && <X className="w-3 h-3 ml-0.5" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-3" data-testid="offline-drives-popover">
        <p className="text-sm font-medium">{tr("Drives waiting to be plugged in")}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{tr("These cards are kept safe. Connect the drive (or wake your NAS) and they can play again.")}</p>
        <div className="mt-3 space-y-1.5 max-h-60 overflow-y-auto">
          {roots.map((r) => (
            <div key={r} className="flex items-center gap-2 p-2 rounded-md bg-secondary/40 border border-border/50" data-testid={`offline-drive-row-${idOf(r)}`}>
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span className="flex-1 min-w-0 truncate text-xs font-medium" title={r}>{driveLabel(r, names)}</span>
              <span className="text-xs text-muted-foreground shrink-0" data-testid={`offline-drive-count-${idOf(r)}`}>{trn(byDrive[r].length, "card waiting", "cards waiting")}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={check} disabled={checking} data-testid="offline-drives-check-btn">
            <RefreshCw className={"w-3.5 h-3.5 mr-1.5" + (checking ? " animate-spin" : "")} />{tr("Check again")}
          </Button>
          <Button size="sm" className="h-8 text-xs flex-1" onClick={onShowAll} data-testid="offline-drives-show-btn">
            {active ? tr("Show all titles") : tr("Show waiting titles")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
