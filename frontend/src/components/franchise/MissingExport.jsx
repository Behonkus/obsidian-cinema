import { useEffect, useState } from "react";
import { Copy, FileText, FileDown, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { tr, trn } from "@/lib/i18n";
import { loadFonts, newDoc } from "@/components/PdfExportDialog";

const WISH_KEY = "obsidian_cinema_missing_wishlist";
const readWish = () => { try { return new Set(JSON.parse(localStorage.getItem(WISH_KEY) || "[]")); } catch (e) { return new Set(); } };

// Ticked missing films (TMDB ids), remembered between sessions
export const useWishlist = () => {
  const [wish, setWish] = useState(readWish);
  useEffect(() => {
    const on = () => setWish(readWish());
    window.addEventListener("oc-wishlist", on);
    return () => window.removeEventListener("oc-wishlist", on);
  }, []);
  const save = (next) => { localStorage.setItem(WISH_KEY, JSON.stringify([...next])); setWish(next); };
  const toggle = (id) => { const next = new Set(wish); if (next.has(id)) next.delete(id); else next.add(id); save(next); };
  return { wish, toggle, clear: () => save(new Set()) };
};

export const filmLine = (p) => `${p.title}${p.release_date ? ` (${p.release_date.slice(0, 4)})` : ""}`;

// One "Title (Year)" line per missing film, no duplicates, A–Z; optionally only ticked ones
export const missingLines = (list, only) => {
  const seen = new Map();
  list.forEach((f) => f.missing.forEach((p) => {
    if (!seen.has(p.id) && (!only || only.has(p.id))) seen.set(p.id, filmLine(p));
  }));
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
};

export const copyLines = async (lines) => {
  try { await navigator.clipboard.writeText(lines.join("\n")); toast.success(tr("Copied {films} to the clipboard", { films: trn(lines.length, "film", "films") })); }
  catch (e) { toast.error(tr("Couldn't copy. Try saving as TXT instead.")); }
};

const download = (blob, name) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

export const MissingExport = ({ list, wishlist }) => {
  const [busy, setBusy] = useState(false);
  const [onlyTicked, setOnlyTicked] = useState(true);
  const all = missingLines(list);
  const ticked = missingLines(list, wishlist.wish);
  const useTicked = onlyTicked && ticked.length > 0;
  const lines = useTicked ? ticked : all;
  if (!all.length) return null;
  const name = `missing-films-${new Date().toISOString().slice(0, 10)}`;

  const saveTxt = () => download(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/plain;charset=utf-8" }), `${name}.txt`);
  const copy = () => copyLines(lines);
  const savePdf = async () => {
    setBusy(true);
    try {
      const doc = newDoc(await loadFonts(lines.map((title) => ({ title }))));
      doc.setFontSize(10);
      const h = doc.internal.pageSize.getHeight();
      let y = 15;
      lines.forEach((l) => {
        if (y > h - 12) { doc.addPage(); y = 15; }
        doc.text(l, 15, y, { maxWidth: 180 });
        y += 5.5;
      });
      doc.save(`${name}.pdf`);
    } catch (e) { toast.error(tr("Couldn't create the PDF.")); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="franchise-missing-export">
      <span className="text-xs text-muted-foreground" data-testid="franchise-missing-export-count">{tr("{films} missing in total", { films: trn(all.length, "film", "films") })}</span>
      <div className="mr-auto flex items-center gap-2">
        {ticked.length > 0 ? (
          <>
            <label className="flex items-center gap-1.5 text-xs cursor-pointer" data-testid="franchise-missing-only-ticked">
              <input type="checkbox" className="accent-primary" checked={onlyTicked} onChange={(e) => setOnlyTicked(e.target.checked)} data-testid="franchise-missing-only-ticked-checkbox" />
              {tr("Export only ticked ({n})", { n: ticked.length })}
            </label>
            <button type="button" className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-0.5" onClick={wishlist.clear} data-testid="franchise-missing-clear-ticks"><X className="w-3 h-3" />{tr("Clear ticks")}</button>
          </>
        ) : <span className="text-[11px] text-muted-foreground/70" data-testid="franchise-missing-tick-hint">{tr("Tip: click films to tick the ones you're hunting for")}</span>}
      </div>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={copy} data-testid="franchise-missing-copy-btn"><Copy className="w-3.5 h-3.5" />{tr("Copy list")}</Button>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={saveTxt} data-testid="franchise-missing-txt-btn"><FileText className="w-3.5 h-3.5" />{tr("Save as TXT")}</Button>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={savePdf} disabled={busy} data-testid="franchise-missing-pdf-btn">{busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}{tr("Save as PDF")}</Button>
    </div>
  );
};
