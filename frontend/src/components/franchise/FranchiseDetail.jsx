import { ArrowLeft, Clock, Play, Projector, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "./FranchiseTile";
import { formatBinge } from "@/lib/franchises";
import { tr } from "@/lib/i18n";

const yearOf = (d) => (d ? d.slice(0, 4) : "TBA");

// One franchise: every part in release order, owned ones clickable, missing ones faded
export const FranchiseDetail = ({ f, onBack, onOpenMovie, onPlay, onLobby }) => {
  const ownedByTmdb = new Map(f.owned.map((m) => [m.tmdb_id, m]));
  return (
    <div className="space-y-4" data-testid="franchise-detail">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onBack} data-testid="franchise-back-btn"><ArrowLeft className="w-4 h-4" /></Button>
        <ProgressRing owned={f.ownedCount} total={f.total} complete={f.complete} size={46} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold truncate" data-testid="franchise-detail-name">{f.name}</h3>
          <p className="text-xs text-muted-foreground">
            {f.complete ? tr("You own every released part") : f.known ? `${tr("{a} of {b} owned", { a: f.ownedCount, b: f.total })} · ${tr("{n} missing", { n: f.missing.length })}` : tr("{n} owned", { n: f.owned.length })}
            {f.upcoming.length ? ` · ${tr("{n} coming", { n: f.upcoming.length })}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs rounded-full border border-border px-3 py-1" title={tr("Back-to-back running time of the parts you own")} data-testid="franchise-binge-clock">
          <Clock className="w-3.5 h-3.5 text-primary" /> {tr("Binge Clock:")} <span className="font-semibold">{formatBinge(f.minutes)}</span>
        </div>
        <Button size="sm" className="h-8 gap-1.5" onClick={() => onPlay(f.owned[0])} data-testid="franchise-watch-order-btn"><Play className="w-3.5 h-3.5" /> {tr("Watch in order")}</Button>
        <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={() => onLobby(f.owned)} data-testid="franchise-lobby-btn"><Projector className="w-3.5 h-3.5" /> {tr("Franchise night")}</Button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {f.parts.map((p, i) => {
          const own = ownedByTmdb.get(p.id);
          const upcoming = !p.release_date || p.release_date > new Date().toISOString().slice(0, 10);
          return (
            <button key={p.id} type="button" disabled={!own} onClick={() => own && onOpenMovie(own)}
              className={`oc-fr-tile text-left ${own ? "group" : "cursor-default"}`} style={{ animationDelay: i * 40 + "ms" }} data-testid={`franchise-part-${p.id}`}>
              <div className={`relative aspect-[2/3] rounded-md overflow-hidden ring-1 ${own ? "ring-primary/40 group-hover:ring-primary" : "ring-border"}`}>
                {(own ? own.poster_path : p.poster_path)
                  ? <img src={own ? own.poster_path : p.poster_path} alt="" loading="lazy" className={`w-full h-full object-cover ${own ? "" : "grayscale opacity-35"}`} />
                  : <div className="w-full h-full bg-secondary" />}
                <span className="absolute top-1 left-1 text-[10px] font-bold rounded bg-black/70 px-1.5">{i + 1}</span>
                {!own && (
                  <span className={`absolute inset-x-1 bottom-1 text-center text-[10px] font-semibold rounded px-1 py-0.5 ${upcoming ? "bg-sky-500/80 text-white" : "bg-black/75 text-amber-300"}`} data-testid={`franchise-missing-${p.id}`}>
                    {upcoming ? <><CalendarClock className="inline w-3 h-3 mr-0.5" />{tr("Coming")} {yearOf(p.release_date)}</> : "Missing"}
                  </span>
                )}
              </div>
              <p className={`mt-1 text-[11px] leading-tight line-clamp-2 ${own ? "group-hover:text-primary" : "text-muted-foreground"}`}>{p.title}</p>
              <p className="text-[10px] text-muted-foreground">{yearOf(p.release_date)}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
