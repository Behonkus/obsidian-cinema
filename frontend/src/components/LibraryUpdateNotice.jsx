import { Loader2, CheckCircle2 } from "lucide-react";

const BIG_LIBRARY = 1500;

// Compact pill in the toolbar, right of the search bar: never covers buttons or open movie cards
export const LibraryUpdateNotice = ({ notice, size }) => {
  if (!notice) return null;
  const done = notice.phase === 'done';
  const sub = done ? notice.text : size >= BIG_LIBRARY ? `${size.toLocaleString()} titles — expect a brief slowdown` : 'looking for new and removed files';
  return (
    <div className="pointer-events-none oc-chip-in min-w-0" role="status" aria-live="polite" data-testid="library-update-notice">
      <div className={'flex items-center gap-2 h-8 rounded-full border pl-2.5 pr-3.5 min-w-0 ' + (done ? 'bg-emerald-950/80 border-emerald-500/50' : 'bg-primary/10 border-primary/60 oc-update-pulse')}>
        {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />}
        <p className="text-xs font-semibold whitespace-nowrap" data-testid="library-update-title">
          {done ? 'Library updated' : `Updating library${notice.total > 1 ? ` · ${Math.min(notice.done + 1, notice.total)}/${notice.total}` : ''}`}
        </p>
        <p className="text-[11px] text-muted-foreground truncate" title={sub} data-testid="library-update-sub">{sub}</p>
      </div>
    </div>
  );
};
