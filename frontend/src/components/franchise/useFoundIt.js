import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { readFranchiseCache } from "@/lib/franchises";
import { tr } from "@/lib/i18n";

const WISH_KEY = "obsidian_cinema_missing_wishlist";
const ownedIds = (movies) => new Set(movies.filter((m) => m.tmdb_id && m.media_type !== "tv").map((m) => Number(m.tmdb_id)));

// Toast when a film that was on a franchise's missing list shows up in the library (after a scan or match)
export function useFoundItAlerts(movies) {
  const prev = useRef(null);
  useEffect(() => {
    if (!movies.length) return;
    const now = ownedIds(movies);
    const before = prev.current;
    prev.current = now;
    if (!before) return;
    const added = [...now].filter((id) => !before.has(id));
    if (!added.length) return;
    const cache = readFranchiseCache();
    const found = [];
    Object.values(cache).forEach((f) => {
      const parts = f.parts || [];
      added.forEach((id) => {
        const p = parts.find((x) => x.id === id);
        if (!p) return;
        const released = parts.filter((x) => x.release_date && x.release_date <= new Date().toISOString().slice(0, 10));
        found.push({ title: p.title, year: (p.release_date || "").slice(0, 4), franchise: f.name, id, complete: released.length > 1 && released.every((x) => now.has(x.id)) });
      });
    });
    if (!found.length) return;
    let wish = [];
    try { wish = JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); } catch (e) { wish = []; }
    const ticked = found.filter((f) => wish.includes(f.id));
    if (ticked.length) {
      localStorage.setItem(WISH_KEY, JSON.stringify(wish.filter((id) => !ticked.some((f) => f.id === id))));
      window.dispatchEvent(new Event("oc-wishlist"));
    }
    // Shown a moment later so the scan/match summary toasts (which clear the toast area) don't swallow it
    setTimeout(() => announce(found), 1500);
  }, [movies]);
}

function announce(found) {
    if (found.length > 3) {
      toast.success(tr("Found {n} films from your franchises' missing lists", { n: found.length }), { description: found.slice(0, 4).map((f) => f.title).join(", ") + (found.length > 4 ? "…" : ""), duration: 8000 });
      return;
    }
    found.forEach((f) => {
      const name = f.year ? `${f.title} (${f.year})` : f.title;
      toast.success(tr("Found it! {title}", { title: name }), {
        description: f.complete ? tr("{franchise} is now complete.", { franchise: f.franchise }) : tr("It was missing from {franchise}.", { franchise: f.franchise }),
        duration: 8000,
      });
    });
}
