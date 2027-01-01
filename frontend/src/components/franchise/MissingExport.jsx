import { useState } from "react";
import { Copy, FileText, FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { tr, trn } from "@/lib/i18n";
import { loadFonts, newDoc } from "@/components/PdfExportDialog";

// One "Title (Year)" line per missing film, no duplicates, A–Z
export const missingLines = (list) => {
  const seen = new Map();
  list.forEach((f) => f.missing.forEach((p) => {
    if (!seen.has(p.id)) seen.set(p.id, `${p.title}${p.release_date ? ` (${p.release_date.slice(0, 4)})` : ""}`);
  }));
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
};

const download = (blob, name) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

export const MissingExport = ({ list }) => {
  const [busy, setBusy] = useState(false);
  const lines = missingLines(list);
  if (!lines.length) return null;
  const name = `missing-films-${new Date().toISOString().slice(0, 10)}`;

  const saveTxt = () => download(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/plain;charset=utf-8" }), `${name}.txt`);
  const copy = async () => {
    try { await navigator.clipboard.writeText(lines.join("\n")); toast.success(tr("Copied {films} to the clipboard", { films: trn(lines.length, "film", "films") })); }
    catch (e) { toast.error(tr("Couldn't copy. Try saving as TXT instead.")); }
  };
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
      <span className="text-xs text-muted-foreground mr-auto" data-testid="franchise-missing-export-count">{tr("{films} missing in total", { films: trn(lines.length, "film", "films") })}</span>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={copy} data-testid="franchise-missing-copy-btn"><Copy className="w-3.5 h-3.5" />{tr("Copy list")}</Button>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={saveTxt} data-testid="franchise-missing-txt-btn"><FileText className="w-3.5 h-3.5" />{tr("Save as TXT")}</Button>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={savePdf} disabled={busy} data-testid="franchise-missing-pdf-btn">{busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}{tr("Save as PDF")}</Button>
    </div>
  );
};
