import { useEffect, useMemo, useRef, useState } from "react";
import { Library, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { groupFranchises, franchiseStatus, useFranchiseInfo } from "@/lib/franchises";
import { FranchiseTile } from "./FranchiseTile";
import { FranchiseDetail } from "./FranchiseDetail";
import { FranchiseSummary, MissingList } from "./FranchiseSummary";
import { MissingExport, useWishlist } from "./MissingExport";
import { tr } from "@/lib/i18n";

const PAGE = 60;

// Show tiles 60 at a time, adding more as the end comes into view
function useReveal(resetKey) {
  const [limit, setLimit] = useState(PAGE);
  const ref = useRef(null);
  useEffect(() => { setLimit(PAGE); }, [resetKey]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) setLimit((l) => l + PAGE); }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  });
  return [limit, ref];
}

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
  const wishlist = useWishlist();
  useEffect(() => { if (open) setOpenId(startId || null); }, [open, startId]);
  const current = list.find((f) => f.id === openId);
  const shown = useMemo(() => list.filter((f) => (tab === "complete" ? f.complete : tab === "incomplete" ? !f.complete : true)), [list, tab]);
  const [limit, sentinel] = useReveal(tab + (open ? 1 : 0));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[88vh] overflow-y-auto" data-testid="franchise-vault">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Library className="w-5 h-5 text-amber-400" /> {tr("Franchise Vault")}
            <span className="text-xs font-normal text-muted-foreground">{tr("sequels, prequels & series you own")}</span>
            {loading && <span className="ml-auto mr-6 text-[11px] font-normal text-muted-foreground flex items-center gap-1" data-testid="franchise-loading"><Loader2 className="w-3 h-3 animate-spin" /> {tr("Checking TMDB for every part…")} {loading.done}/{loading.total}</span>}
          </DialogTitle>
        </DialogHeader>
        {!list.length ? (
          <p className="text-sm text-muted-foreground py-10 text-center" data-testid="franchise-empty">{scan && scan.running
            ? tr("Finding your franchises… {done} of {total} matched titles checked so far. Series appear here as they're found.", { done: scan.done, total: scan.total })
            : tr("No franchises found yet. Matched movies are checked for their series in the background, so they'll appear here once found.")}</p>
        ) : current ? (
          <FranchiseDetail f={current} onBack={() => setOpenId(null)} onOpenMovie={onOpenMovie} onPlay={onPlay} onLobby={onLobby} />
        ) : (
          <div className="space-y-4">
            <FranchiseSummary list={list} onPick={setOpenId} />
            <div className="flex gap-1" data-testid="franchise-tabs">
              {TABS.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setTab(id)} data-testid={`franchise-tab-${id}`}
                  className={`text-xs rounded-full px-3 py-1 transition-colors ${tab === id ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground"}`}>{tr(label)}</button>
              ))}
            </div>
            {tab === "missing" ? <div className="space-y-3"><MissingExport list={list} wishlist={wishlist} /><MissingList list={list} onPick={setOpenId} limit={limit} sentinel={sentinel} wishlist={wishlist} /></div> : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {shown.slice(0, limit).map((f, i) => <FranchiseTile key={f.id} f={f} index={i} onClick={() => setOpenId(f.id)} />)}
                {shown.length > limit && <div ref={sentinel} className="col-span-full h-8" data-testid="franchise-more-sentinel" />}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
