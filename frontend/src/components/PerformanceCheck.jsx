import { useState } from "react";
import { Gauge, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getEffectsPref, LITE_THRESHOLD } from "@/lib/effects";
import { tr, trc, num1, currentLanguage } from "@/lib/i18n";

const LIB_KEY = 'obsidian_cinema_local_movies';
const fmt = (ms) => tr('{n} ms', { n: ms < 10 ? num1(ms) : Math.round(ms).toLocaleString() });
const time = (fn) => { const t = performance.now(); fn(); return performance.now() - t; };
const median = (fn) => [time(fn), time(fn), time(fn)].sort((a, b) => a - b)[1];

// Count frames for ~1.2s; long frames are the stutters you'd feel while scrolling
const measureFrames = () => new Promise((resolve) => {
  const stamps = [];
  const start = performance.now();
  const tick = (t) => { stamps.push(t); if (t - start < 1200) requestAnimationFrame(tick); else resolve(stamps); };
  requestAnimationFrame(tick);
});

async function runCheck() {
  const raw = localStorage.getItem(LIB_KEY) || '[]';
  let list = [];
  const load = median(() => { list = JSON.parse(raw); });
  const titles = list.map(m => String(m.title || ''));
  const search = median(() => titles.filter(t => t.toLowerCase().includes('the')));
  const sort = median(() => [...titles].sort((a, b) => a.localeCompare(b)));
  const stamps = await measureFrames();
  const gaps = stamps.slice(1).map((t, i) => t - stamps[i]);
  const fps = Math.round(gaps.length / ((stamps[stamps.length - 1] - stamps[0]) / 1000));
  const janky = gaps.filter(g => g > 34).length;
  return { count: list.length, mb: raw.length / 1048576, load, search, sort, fps, janky };
}

const grade = (ms, fast, ok) => (ms <= fast ? [trc('Fast', 'speed grade'), 'text-emerald-400'] : ms <= ok ? [trc('Good', 'speed grade'), 'text-amber-300'] : [trc('Slow', 'speed grade'), 'text-red-400']);
const Stat = ({ label, value, ms, fast, ok, testid }) => {
  const [word, cls] = grade(ms, fast, ok);
  return (
    <div className="rounded-lg bg-secondary/40 border border-border/50 px-2.5 py-1.5" data-testid={testid}>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold"><span className={cls}>{word}</span> <span className="text-xs font-normal text-muted-foreground">{value}</span></p>
    </div>
  );
};

const tipFor = (r) => {
  if (r.fps < 45 || r.janky > 3) return getEffectsPref() === 'lite' ? tr('This PC is working hard. Closing other apps or using Small posters will help scrolling.') : tr('Scrolling may stutter on this PC: switch Library Visual Effects to Lite for the smoothest feel.');
  if (r.count > LITE_THRESHOLD && getEffectsPref() === 'full') return tr('With {n} titles, Auto effects would keep scrolling lighter than Full.', { n: r.count });
  return tr('Everything looks quick. Your library loads 100 posters at a time as you scroll, so even huge collections stay smooth.');
};

export const PerformanceCheck = () => {
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState(null);
  const run = async () => { setBusy(true); try { setR(await runCheck()); } finally { setBusy(false); } };
  return (
    <Card className="bg-card border-border h-full flex flex-col" data-testid="performance-check-card">
      <CardHeader className="pb-1 pt-3 px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Gauge className="w-4 h-4 text-primary" /> {tr("How fast is my library?")}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-2 flex-1 flex flex-col">
        {!r && <p className="text-xs text-muted-foreground">{tr("A two-second check of how quickly your library loads, searches, sorts and scrolls on this PC.")}</p>}
        {!r && (
          <div className="grid grid-cols-2 gap-1.5" data-testid="performance-placeholder">
            {[trc("Load", "measurement"), trc("Search", "measurement"), trc("Sort", "measurement"), trc("Scroll", "measurement")].map((l) => (
              <div key={l} className="rounded-md border border-dashed border-border/70 bg-secondary/20 px-2 py-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</p>
                <p className="text-sm font-semibold text-muted-foreground/60">—</p>
              </div>
            ))}
          </div>
        )}
        {r && (
          <>
            <div className="grid grid-cols-2 gap-1.5" data-testid="performance-results">
              <Stat label={trc("Load", "measurement")} value={fmt(r.load)} ms={r.load} fast={150} ok={600} testid="perf-load" />
              <Stat label={trc("Search", "measurement")} value={fmt(r.search)} ms={r.search} fast={16} ok={60} testid="perf-search" />
              <Stat label={trc("Sort", "measurement")} value={fmt(r.sort)} ms={r.sort} fast={50} ok={250} testid="perf-sort" />
              <Stat label={trc("Scroll", "measurement")} value={tr('{n} fps', { n: r.fps })} ms={r.janky > 3 ? 999 : 60 - Math.min(r.fps, 60)} fast={12} ok={25} testid="perf-scroll" />
            </div>
            <p className="text-[11px] text-muted-foreground" data-testid="perf-summary">{tr('{n} titles', { n: r.count })} · {tr('{mb} MB library.', { mb: num1(r.mb) })}{['zh', 'ja'].includes(currentLanguage) ? '' : ' '}{tipFor(r)}</p>
          </>
        )}
        <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 !mt-auto self-start" onClick={run} disabled={busy} data-testid="perf-run-btn">
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Gauge className="w-3.5 h-3.5" />}
          {busy ? tr('Checking…') : r ? tr("Check again") : tr("Run speed check")}
        </Button>
      </CardContent>
    </Card>
  );
};
