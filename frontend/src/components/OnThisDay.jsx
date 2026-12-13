import { useMemo, useState } from "react";
import { CalendarHeart, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { thumbUrl } from "@/lib/tmdbMatcher";

const KEY = "obsidian_cinema_otd_hidden";
const OFF_KEY = "obsidian_cinema_otd_off";
const isEnabled = () => localStorage.getItem(OFF_KEY) !== "1";

export const OnThisDaySetting = () => {
  const [on, setOn] = useState(isEnabled);
  const toggle = (v) => { setOn(v); if (v) localStorage.removeItem(OFF_KEY); else localStorage.setItem(OFF_KEY, "1"); };
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-3 mb-3" data-testid="on-this-day-setting">
      <CalendarHeart className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">On this day</p>
        <p className="text-xs text-muted-foreground">Show a small banner above New Arrivals for titles first released on today's date in past years.</p>
      </div>
      <Switch checked={on} onCheckedChange={toggle} data-testid="on-this-day-switch" />
    </div>
  );
};
const todayKey = () => new Date().toDateString();

const yearsAgoText = (n) => (n === 1 ? "1 year ago today" : `${n} years ago today`);

// Titles first released on today's date in earlier years
export const OnThisDay = ({ movies, onOpen, gathering }) => {
  const [hidden, setHidden] = useState(() => !isEnabled() || localStorage.getItem(KEY) === todayKey());
  const { items, next } = useMemo(() => {
    const now = new Date();
    const md = String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const year = now.getFullYear();
    const dated = movies.filter((m) => typeof m.release_date === "string" && /^\d{4}-\d{2}-\d{2}/.test(m.release_date) && parseInt(m.release_date, 10) < year);
    const today = dated.filter((m) => m.release_date.slice(5, 10) === md)
      .map((m) => ({ m, ago: year - parseInt(m.release_date, 10) })).sort((a, b) => b.ago - a.ago);
    // Nearest upcoming anniversary, shown when nothing matches today
    let best = null;
    const start = new Date(year, now.getMonth(), now.getDate());
    dated.forEach((m) => {
      const [, mo, d] = m.release_date.slice(0, 10).split("-").map(Number);
      let when = new Date(year, mo - 1, d);
      if (when <= start) when = new Date(year + 1, mo - 1, d);
      const days = Math.round((when - start) / 86400000);
      if (!best || days < best.days) best = { m, days, when };
    });
    return { items: today, next: best };
  }, [movies]);
  if (hidden) return null;
  if (!items.length && !next) return gathering ? (
    <div className="mb-3 flex items-center gap-2 text-[11px] text-muted-foreground" data-testid="on-this-day-gathering">
      <CalendarHeart className="w-3.5 h-3.5 text-amber-400/70" />
      <span>On this day: collecting release dates from TMDB, anniversaries will appear here shortly.</span>
    </div>
  ) : null;
  const hide = () => { localStorage.setItem(KEY, todayKey()); setHidden(true); };
  if (!items.length) return (
    <div className="mb-3 flex items-center gap-2 text-[11px] text-muted-foreground" data-testid="on-this-day-next">
      <CalendarHeart className="w-3.5 h-3.5 text-amber-400/70" />
      <span>On this day: nothing from your library today. Next up:</span>
      <button type="button" onClick={() => onOpen(next.m)} className="text-amber-300 hover:underline" data-testid="on-this-day-next-btn">{next.m.title}</button>
      <span>{next.days === 1 ? "tomorrow" : `on ${next.when.toLocaleDateString(undefined, { day: "numeric", month: "long" })} (in ${next.days} days)`}</span>
      <button type="button" onClick={hide} className="p-0.5 rounded hover:bg-white/10" title="Hide for today" data-testid="on-this-day-hide"><X className="w-3 h-3" /></button>
    </div>
  );
  return (
    <div className="oc-otd mb-4 rounded-xl border border-amber-500/25 px-3 py-2 flex items-center gap-3" data-testid="on-this-day">
      <div className="flex items-center gap-2 shrink-0">
        <CalendarHeart className="w-4 h-4 text-amber-400" />
        <span className="text-xs font-semibold">On this day</span>
      </div>
      <div className="flex gap-2 overflow-x-auto min-w-0 flex-1 py-0.5" data-testid="on-this-day-list">
        {items.slice(0, 8).map(({ m, ago }) => (
          <button key={m.id} type="button" onClick={() => onOpen(m)} data-testid={`on-this-day-${m.id}`}
            className="oc-otd-chip shrink-0 flex items-center gap-2 pr-3 rounded-lg bg-background/50 hover:bg-background/80 border border-border/50">
            {m.poster_path ? <img src={thumbUrl(m.poster_path, "w92")} alt="" className="w-7 h-10 object-cover rounded-l-lg" loading="lazy" /> : <span className="w-7 h-10 rounded-l-lg bg-secondary" />}
            <span className="text-left">
              <span className="block text-xs font-medium max-w-[11rem] truncate">{m.title}</span>
              <span className="block text-[10px] text-amber-300/90">{yearsAgoText(ago)}</span>
            </span>
          </button>
        ))}
        {items.length > 8 && <span className="self-center text-[11px] text-muted-foreground shrink-0">+{items.length - 8} more</span>}
      </div>
      <button type="button" onClick={hide} className="p-1 text-muted-foreground hover:text-foreground transition-colors shrink-0" title="Hide for today" data-testid="on-this-day-hide">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
