import { t } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles, X, PanelTop, PanelRight, Dices } from "lucide-react";
import { thumbUrl } from "@/lib/tmdbMatcher";
import { tr } from "@/lib/i18n";

const FOLD_KEY = "obsidian_cinema_just_added_folded";
const MODE_KEY = "obsidian_cinema_just_added_mode";
const SEEN_KEY = "obsidian_cinema_just_added_seen";
export const SHELF_MODES = [
  { id: "shelf", label: tr("Top of library") },
  { id: "drawer", label: tr("Side drawer") },
  { id: "off", label: tr("Hidden") },
];
export const getShelfMode = () => localStorage.getItem(MODE_KEY) || "shelf";
export const setShelfMode = (m) => localStorage.setItem(MODE_KEY, m);
const isHD = (m) => /\b(2160p|4k|uhd|1080p|blu-?ray|bdremux|remux)\b/i.test(m.file_name || "");

// One case on the shelf: a spine that slides out to show its cover on hover
const CaseSpine = ({ movie, onOpen, state }) => {
  const bluray = isHD(movie);
  const poster = movie.poster_path ? thumbUrl(movie.poster_path, "w342") : null;
  return (
    <button
      type="button"
      onClick={() => onOpen(movie)}
      className={`oc-case group ${bluray ? "oc-case-bluray" : "oc-case-dvd"}${state ? ` oc-case-${state}` : ""}`}
      title={movie.title + (movie.year ? ` (${movie.year})` : "")}
      data-testid={`just-added-case-${movie.id}`}
    >
      {poster && <img src={poster} alt="" loading="lazy" className="oc-case-cover" />}
      <span className="oc-case-spine">
        {poster && <img src={poster} alt="" aria-hidden="true" className="oc-case-spine-art" />}
        <span className="oc-case-band">{bluray ? "BLU-RAY" : "DVD"}</span>
        <span className="oc-case-title">{movie.title}</span>
        {movie.year && <span className="oc-case-year">{movie.year}</span>}
      </span>
    </button>
  );
};

// Shuffle a highlight along the shelf, then pull one case out and open it
function usePicker(items, isPlayed, onOpen) {
  const [lit, setLit] = useState(null);
  const [picked, setPicked] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const pick = () => {
    if (picked || !items.length) return;
    const fresh = items.filter(m => !isPlayed(m.id));
    const pool = fresh.length ? fresh : items;
    const winner = pool[Math.floor(Math.random() * pool.length)];
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      timers.current.push(setTimeout(() => setLit(items[Math.floor(Math.random() * items.length)].id), 70 * i + i * i * 4));
    }
    const end = 70 * steps + steps * steps * 4;
    timers.current.push(setTimeout(() => {
      setLit(null); setPicked(winner.id);
      document.querySelector(`[data-testid="just-added-case-${winner.id}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }, end));
    timers.current.push(setTimeout(() => { setPicked(null); onOpen(winner); }, end + 1100));
  };
  return { lit, picked, pick, busy: !!picked || lit != null };
}

export const JustAddedShelf = ({ items, onOpen, onMode, isPlayed = () => false }) => {
  const [folded, setFolded] = useState(() => localStorage.getItem(FOLD_KEY) === "1");
  const toggle = () => { setFolded(!folded); localStorage.setItem(FOLD_KEY, folded ? "0" : "1"); };
  const picker = usePicker(items, isPlayed, onOpen);
  const pickForMe = () => { if (folded) { setFolded(false); localStorage.setItem(FOLD_KEY, "0"); } picker.pick(); };
  if (!items.length) return null;
  return (
    <section className="mb-6" data-testid="just-added-shelf">
      <button type="button" onClick={toggle} className="flex items-center gap-2 mb-2 text-sm font-semibold font-[Outfit] hover:text-primary transition-colors" data-testid="just-added-toggle">
        <Sparkles className="w-4 h-4 text-primary" /> {t("New Arrivals")}
        <span className="text-xs font-normal text-muted-foreground">{items.length}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${folded ? "-rotate-90" : ""}`} />
      </button>
      <div className="float-right -mt-8 flex items-center gap-3">
        <button type="button" onClick={pickForMe} disabled={picker.busy} className="oc-pick-btn" data-testid="just-added-pick-btn">
          <Dices className={`w-3.5 h-3.5 ${picker.busy ? "animate-spin" : ""}`} /> {t("Pick something for me")}
        </button>
        <button type="button" onClick={() => onMode("drawer")} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors" data-testid="just-added-to-drawer">
          <PanelRight className="w-3.5 h-3.5" /> {t("Move Shelf to Side Drawer")}
        </button>
      </div>
      {!folded && (
        <div className="oc-shelf" data-testid="just-added-row">
          <div className="oc-shelf-row">
            {items.map(m => <CaseSpine key={m.id} movie={m} onOpen={onOpen} state={picker.picked === m.id ? "picked" : picker.lit === m.id ? "lit" : null} />)}
          </div>
          <div className="oc-shelf-board" aria-hidden="true" />
        </div>
      )}
    </section>
  );
};

// A case lying on its side in the drawer stack; hover lifts it out to show the cover
const LyingCase = ({ movie, onOpen, index }) => {
  const bluray = isHD(movie);
  const poster = movie.poster_path ? thumbUrl(movie.poster_path, "w185") : null;
  return (
    <button type="button" onClick={() => onOpen(movie)} style={{ animationDelay: `${index * 35}ms` }}
      className={`oc-lying group ${bluray ? "oc-case-bluray" : "oc-case-dvd"}`} title={movie.title} data-testid={`drawer-case-${movie.id}`}>
      {poster && <img src={poster} alt="" aria-hidden="true" className="oc-lying-art" />}
      <span className="oc-lying-band">{bluray ? "BLU-RAY" : "DVD"}</span>
      {poster && <img src={poster} alt="" className="oc-lying-cover" />}
      <span className="oc-lying-title">{movie.title}</span>
      {movie.year && <span className="oc-lying-year">{movie.year}</span>}
    </button>
  );
};

// Right-edge tab + sliding drawer holding the newest titles as a stack of cases
export const JustAddedDrawer = ({ items, onOpen, onMode }) => {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(() => Number(localStorage.getItem(SEEN_KEY)) || 0);
  const hasNew = items.some(m => (m.added_at || 0) > seen);
  const show = () => {
    setOpen(true);
    const now = Date.now();
    setSeen(now);
    localStorage.setItem(SEEN_KEY, String(now));
  };
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);
  if (!items.length) return null;
  const pick = (m) => { setOpen(false); onOpen(m); };
  return (
    <>
      <button type="button" onClick={show} className={`oc-drawer-tab ${open ? "oc-drawer-tab-hidden" : ""}`} data-testid="just-added-tab" aria-label={tr("Open New Arrivals drawer")}>
        <span className="oc-drawer-tab-stack" aria-hidden="true"><i /><i /><i /></span>
        <span className="oc-drawer-tab-label">{t("New Arrivals")}</span>
        {hasNew && <span className="oc-drawer-dot" data-testid="just-added-new-dot" />}
      </button>
      {open && <div className="oc-drawer-scrim" onClick={() => setOpen(false)} data-testid="just-added-scrim" />}
      <aside className={`oc-drawer ${open ? "oc-drawer-open" : ""}`} aria-hidden={!open} data-testid="just-added-drawer">
        <header className="oc-drawer-head">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-primary/90">{tr("New arrivals")}</p>
            <h3 className="text-lg font-bold font-[Outfit] flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> {t("New Arrivals")} <span className="text-xs font-normal text-muted-foreground">{items.length}</span></h3>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => { setOpen(false); onMode("shelf"); }} title={tr("Show as a shelf at the top of the library")} className="oc-drawer-icon" data-testid="just-added-to-shelf"><PanelTop className="w-4 h-4" /></button>
            <button type="button" onClick={() => setOpen(false)} title={tr("Close")} className="oc-drawer-icon" data-testid="just-added-close"><X className="w-4 h-4" /></button>
          </div>
        </header>
        <div className="oc-drawer-stack">
          {open && items.map((m, i) => <LyingCase key={m.id} movie={m} onOpen={pick} index={i} />)}
        </div>
        <div className="oc-drawer-base" aria-hidden="true" />
      </aside>
    </>
  );
};
