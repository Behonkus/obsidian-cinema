import { Loader2, CheckCircle2 } from "lucide-react";

const BIG_LIBRARY = 1500;

// Pinned pill while folders are being checked, then a short "Library updated" confirmation
export const LibraryUpdateNotice = ({ notice, size }) => {
  if (!notice) return null;
  const done = notice.phase === 'done';
  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[60] pointer-events-none oc-chip-in" role="status" aria-live="polite" data-testid="library-update-notice">
      <div className={'flex items-center gap-3 rounded-full border px-5 py-2.5 shadow-2xl ' + (done ? 'bg-emerald-950/95 border-emerald-500/50' : 'bg-background/95 border-primary/60 oc-update-pulse')}>
        {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" />}
        <div className="leading-tight">
          <p className="text-sm font-semibold" data-testid="library-update-title">
            {done ? 'Library updated' : `Updating your library${notice.total > 1 ? ` · folder ${Math.min(notice.done + 1, notice.total)} of ${notice.total}` : ''}`}
          </p>
          <p className="text-[11px] text-muted-foreground" data-testid="library-update-sub">
            {done ? notice.text : size >= BIG_LIBRARY ? `Checking ${size.toLocaleString()} titles — expect a brief slowdown` : 'Looking for new and removed files'}
          </p>
        </div>
      </div>
    </div>
  );
};
