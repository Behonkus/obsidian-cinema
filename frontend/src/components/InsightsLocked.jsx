import { Lock, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n";

export const FREE_LIMIT = 500;
export const isOverFreeLimit = (count) => localStorage.getItem('obsidian_cinema_is_pro') !== 'true' && count > FREE_LIMIT;

export const InsightsLocked = ({ count }) => (
  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 flex items-center gap-4" data-testid="insights-locked">
    <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center shrink-0"><Lock className="w-5 h-5 text-amber-400" /></div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium">Cast &amp; Director Insights are paused</p>
      <p className="text-xs text-muted-foreground mt-0.5">{tr("Your library has")} {count.toLocaleString()} titles, over the Free plan's {FREE_LIMIT}. Upgrade to Pro to unlock insights for your whole collection.</p>
    </div>
    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black font-bold shrink-0" onClick={() => { window.location.hash = '#/activate'; }} data-testid="insights-locked-upgrade-btn">
      <Crown className="w-4 h-4 mr-1" /> {tr("Upgrade")}
    </Button>
  </div>
);
