import { useState } from "react";
import { Loader2, CheckCircle2, CloudDownload, X } from "lucide-react";
import { tr } from "@/lib/i18n";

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
          {done ? tr('Library updated') : tr('Updating library') + (notice.total > 1 ? ` · ${Math.min(notice.done + 1, notice.total)}/${notice.total}` : '')}
        </p>
        <p className="text-[11px] text-muted-foreground truncate" title={sub} data-testid="library-update-sub">{sub}</p>
      </div>
    </div>
  );
};

// Same spot, shown while franchise and story info is fetched from TMDB in the background
export const TmdbFetchNotice = ({ tags, busy }) => {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem("oc_tmdb_notice_hidden") === "1");
  if (busy || hidden || !tags || !tags.running || tags.total - tags.done < 25) return null;
  const hide = () => { sessionStorage.setItem("oc_tmdb_notice_hidden", "1"); setHidden(true); };
  return (
    <div className="oc-chip-in min-w-0" role="status" aria-live="polite" data-testid="tmdb-fetch-notice">
      <div className="flex items-center gap-2 h-8 rounded-full border border-amber-500/50 bg-amber-500/10 pl-2.5 pr-1.5 min-w-0"
        title={tr("Obsidian Cinema is asking TMDB which franchise each movie belongs to, and for its story tags (used by Smart Search). It runs a few titles per second and pauses while the library updates.")}>
        <CloudDownload className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
        <p className="text-xs font-semibold whitespace-nowrap" data-testid="tmdb-fetch-title">{tr("Getting details from TMDB ·")} {tags.done.toLocaleString()}/{tags.total.toLocaleString()}</p>
        <p className="text-[11px] text-muted-foreground truncate">{tr("may feel a little slower until done")}</p>
        <button type="button" onClick={hide} className="shrink-0 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10" title={tr("Hide for now (it keeps working)")} data-testid="tmdb-fetch-hide"><X className="w-3 h-3" /></button>
      </div>
    </div>
  );
};
