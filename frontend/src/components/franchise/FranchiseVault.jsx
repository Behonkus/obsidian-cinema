import { useEffect, useMemo, useState } from "react";
import { Library, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { groupFranchises, franchiseStatus, useFranchiseInfo } from "@/lib/franchises";
import { FranchiseTile } from "./FranchiseTile";
import { FranchiseDetail } from "./FranchiseDetail";
import { FranchiseSummary, MissingList } from "./FranchiseSummary";

const TABS = [["all", "All"], ["incomplete", "In progress"], ["complete", "Complete"], ["missing", "Missing films"]];

// Franchise Vault: sequels, prequels and series you own, what's missing, and ways to watch them
export const FranchiseVault = ({ scan, open, onOpenChange, movies, apiKey, startId, onOpenMovie, onPlay, onLobby }) => {
  const groups = useMemo(() => groupFranchises(movies), [movies]);
  const ids = useMemo(() => (open ? [...groups.keys()] : []), [open, groups]);
  const [info, loading] = useFranchiseInfo(ids, apiKey);
  const list = useMemo(() => [...groups.values()].map((f) => franchiseStatus(f, info[f.id]))
    .sort((a, b) => b.owned.length - a.owned.length || a.name.localeCompare(b.name)), [groups, info]);
  const [tab, setTab] = useState("all");
  const [openId, setOpenId] = useState(null);
  useEffect(() => { if (open) setOpenId(startId || null); }, [open, startId]);
  const current = list.find((f) => f.id === openId);
  const shown = list.filter((f) => (tab === "complete" ? f.complete : tab === "incomplete" ? !f.complete : true));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[88vh] overflow-y-auto" data-testid="franchise-vault">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Library className="w-5 h-5 text-amber-400" /> Franchise Vault
            <span className="text-xs font-normal text-muted-foreground">sequels, prequels &amp; series you own</span>
            {loading && <span className="ml-auto mr-6 text-[11px] font-normal text-muted-foreground flex items-center gap-1" data-testid="franchise-loading"><Loader2 className="w-3 h-3 animate-spin" /> Checking TMDB for every part…</span>}
          </DialogTitle>
        </DialogHeader>
        {!list.length ? (
          <p className="text-sm text-muted-foreground py-10 text-center" data-testid="franchise-empty">{scan && scan.running
            ? `Finding your franchises… ${scan.done} of ${scan.total} matched titles checked so far. Series appear here as they're found.`
            : "No franchises found yet. Matched movies are checked for their series in the background, so they'll appear here once found."}</p>
        ) : current ? (
          <FranchiseDetail f={current} onBack={() => setOpenId(null)} onOpenMovie={onOpenMovie} onPlay={onPlay} onLobby={onLobby} />
        ) : (
          <div className="space-y-4">
            <FranchiseSummary list={list} onPick={setOpenId} />
            <div className="flex gap-1" data-testid="franchise-tabs">
              {TABS.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setTab(id)} data-testid={`franchise-tab-${id}`}
                  className={`text-xs rounded-full px-3 py-1 transition-colors ${tab === id ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground"}`}>{label}</button>
              ))}
            </div>
            {tab === "missing" ? <MissingList list={list} onPick={setOpenId} /> : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {shown.map((f, i) => <FranchiseTile key={f.id} f={f} index={i} onClick={() => setOpenId(f.id)} />)}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
