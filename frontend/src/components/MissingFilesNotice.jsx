import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkLibrary } from "@/components/MissingFilesCheck";
import { tr, trn } from "@/lib/i18n";

const LIB_KEY = "obsidian_cinema_local_movies";
const SESSION_KEY = "oc_missing_files_ids";
const DISMISS_KEY = "oc_missing_files_dismissed";

// Quiet background check after startup; shows a small bar when cards point at files that are gone
export const MissingFilesNotice = ({ ready }) => {
  const [ids, setIds] = useState(null);
  const [dismissed, setDismissed] = useState(() => Number(localStorage.getItem(DISMISS_KEY) || 0));
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready || !window.electronAPI?.pathExists) return;
    const live = new Set(JSON.parse(localStorage.getItem(LIB_KEY) || "[]").map((m) => m.id));
    const cached = sessionStorage.getItem(SESSION_KEY);
    if (cached) { setIds(JSON.parse(cached).filter((id) => live.has(id))); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const movies = JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
      const res = await checkLibrary(movies, () => {});
      const found = res.filter((r) => r.status !== "offline").map((r) => r.m.id);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(found));
      if (!cancelled) setIds(found);
    }, 8000);
    return () => { cancelled = true; clearTimeout(t); };
  }, [ready]);

  const n = ids?.length || 0;
  useEffect(() => {
    if (ids && n < dismissed) { localStorage.setItem(DISMISS_KEY, String(n)); setDismissed(n); }
  }, [ids, n, dismissed]);
  if (!n || n <= dismissed) return null;

  const dismiss = () => { localStorage.setItem(DISMISS_KEY, String(n)); setDismissed(n); };

  return (
    <div className="flex items-center gap-3 px-3 py-2 mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs animate-in fade-in slide-in-from-top-1" data-testid="missing-files-notice">
      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
      <p className="flex-1 min-w-0" data-testid="missing-files-notice-text">
        <span className="font-medium text-amber-300">{trn(n, "card points at a file that no longer exists", "cards point at files that no longer exist")}</span>
        <span className="text-muted-foreground">{" · " + tr("Drives that are unplugged are not counted.")}</span>
      </p>
      <Button size="sm" variant="outline" className="h-7 text-xs shrink-0" onClick={() => navigate("/tools/missing-files?scan=1")} data-testid="missing-files-notice-review-btn">
        {tr("Review")}
      </Button>
      <button onClick={dismiss} className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors" aria-label={tr("Dismiss")} data-testid="missing-files-notice-dismiss-btn">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
