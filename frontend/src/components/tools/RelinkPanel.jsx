import { useState } from "react";
import { RefreshCw, Link2, FolderPlus, HardDrive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { tr } from "@/lib/i18n";
import { forgetMissing } from "@/components/MissingFilesCheck";

const LIB_KEY = "obsidian_cinema_local_movies";
const driveOf = (p) => (/^[A-Za-z]:/.test(p) ? p.slice(0, 2).toUpperCase() + "\\" : (p.match(/^\\\\[^\\]+\\[^\\]+/) || [null])[0]);
const nameOf = (p) => p.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || p;

// Points existing cards at the scanned files (by part file name, file name, then title + year); unknown files become new cards
function relinkLibrary(existing, scanned) {
  const byTitleYear = {}, byFileName = {}, byFilePath = {}, byPartFileName = {};
  existing.forEach((m) => {
    if (m.file_path) byFilePath[m.file_path] = m;
    if (Array.isArray(m.parts) && m.parts.length > 1) {
      m.parts.forEach((p) => {
        if (p.file_path) byFilePath[p.file_path] = m;
        if (p.file_name) byPartFileName[p.file_name.toLowerCase()] = { movie: m, part: p };
      });
      return;
    }
    const key = ((m.title || "") + "|" + (m.year || "")).toLowerCase();
    if (key !== "|" && !byTitleYear[key]) byTitleYear[key] = m;
    if (m.file_name && !byFileName[m.file_name.toLowerCase()]) byFileName[m.file_name.toLowerCase()] = m;
  });
  let relinked = 0, newFiles = 0, unchanged = 0;
  const updatedIds = new Set();
  scanned.forEach((item) => {
    if (byFilePath[item.file_path]) { unchanged++; return; }
    const fn = (item.file_name || "").toLowerCase();
    const partHit = fn && byPartFileName[fn];
    if (partHit) {
      partHit.part.file_path = item.file_path;
      partHit.part.file_name = item.file_name;
      partHit.movie.file_path = partHit.movie.parts[0].file_path;
      partHit.movie.file_name = partHit.movie.parts[0].file_name;
      byFilePath[item.file_path] = partHit.movie;
      updatedIds.add(partHit.movie.id); relinked++;
      return;
    }
    let match = fn && byFileName[fn] && !updatedIds.has(byFileName[fn].id) ? byFileName[fn] : null;
    if (!match && item.title) {
      const hit = byTitleYear[(item.title + "|" + (item.year || "")).toLowerCase()];
      if (hit && !updatedIds.has(hit.id)) match = hit;
    }
    if (match) {
      match.file_path = item.file_path;
      match.file_name = item.file_name;
      byFilePath[item.file_path] = match;
      updatedIds.add(match.id); relinked++;
    } else {
      const card = { id: Date.now().toString() + Math.random().toString(36).slice(2, 8), file_path: item.file_path, file_name: item.file_name, title: item.title || item.file_name, year: item.year, added_at: Date.now() };
      existing.push(card);
      byFilePath[item.file_path] = card;
      newFiles++;
    }
  });
  return { relinked, newFiles, unchanged, updatedIds };
}

// Re-link Moved Files: pick one or more folders or whole drives, then scan them all in one go
export function RelinkPanel() {
  const [targets, setTargets] = useState([]);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const canRun = !!window.electronAPI?.scanForVideos;
  const key = (p) => p.replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
  const add = (paths) => setTargets((prev) => {
    const out = [...prev];
    paths.filter(Boolean).forEach((p) => { if (!out.some((o) => key(o) === key(p))) out.push(p); });
    return out;
  });

  const pickFolders = async () => {
    const r = await window.electronAPI?.openFolderDialog?.({ properties: ["openDirectory", "multiSelections"] });
    if (r && !r.canceled && r.filePaths?.length) add(r.filePaths);
  };
  const addDrives = () => {
    const dirs = JSON.parse(localStorage.getItem("obsidian_cinema_local_dirs") || "[]");
    const drives = [...new Set(dirs.map(driveOf).filter(Boolean))];
    if (!drives.length) { toast.info(tr("No library folders yet. Use Add folders… to pick where the files are now.")); return; }
    add(drives);
  };

  const run = async () => {
    setResult(null);
    // A folder inside another picked folder is already covered by the outer scan
    const list = targets.filter((t) => !targets.some((o) => o !== t && key(t).startsWith(key(o) + (key(o).endsWith(":") ? "" : "\\")) ));
    const byPath = new Map(), failed = [];
    for (let i = 0; i < list.length; i++) {
      setProgress({ i: i + 1, n: list.length, folder: list[i] });
      try {
        const found = await window.electronAPI.scanForVideos(list[i], true);
        if (found?.length) found.forEach((f) => byPath.set(f.file_path, f)); else failed.push(list[i]);
      } catch (e) { failed.push(list[i]); }
    }
    setProgress(null);
    const scanned = [...byPath.values()];
    if (!scanned.length) {
      setResult({ relinked: 0, newFiles: 0, unchanged: 0, orphaned: 0, files: 0, folders: list.length, failed });
      toast.info(tr("No video files found in these folders."));
      return;
    }
    const existing = JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
    const res = relinkLibrary(existing, scanned);
    const seen = new Set(scanned.map((s) => s.file_path));
    const orphaned = existing.filter((m) => m.file_path && list.some((t) => m.file_path.startsWith(t)) && !seen.has(m.file_path) && !res.updatedIds.has(m.id)).length;
    localStorage.setItem(LIB_KEY, JSON.stringify(existing));
    window.dispatchEvent(new Event("oc-library-updated"));
    forgetMissing(res.updatedIds);
    setResult({ ...res, orphaned, files: scanned.length, folders: list.length, failed });
    if (res.relinked > 0) toast.success(tr("{n} titles re-linked, posters and details kept", { n: res.relinked.toLocaleString() }));
    else if (res.newFiles > 0) toast.success(tr("{n} new titles added", { n: res.newFiles.toLocaleString() }));
    else toast.info(tr("All files already matched to existing library entries."));
  };

  return (
    <div className="space-y-3" data-testid="relink-panel">
      <div>
        <p className="text-sm text-muted-foreground">
          {tr("Use this when movie files were moved or renamed outside Obsidian Cinema, and their cards now show as missing or won't play. For example, after copying movies to a new drive or sorting them into new folders.")}
        </p>
        <ol className="text-xs text-muted-foreground mt-2 space-y-1 list-decimal pl-4" data-testid="relink-steps">
          <li>{tr("Click {btn} and pick every folder or whole drive where the files are now. Hold Ctrl to pick several at once, or use {drives}.", { btn: "\u201c" + tr("Add folders…") + "\u201d", drives: "\u201c" + tr("Add my library drives") + "\u201d" })}</li>
          <li>{tr("Each file is matched to its old card by file name, or by title and year. The card is pointed at the new location and keeps its poster, rating, favourite and cast.")}</li>
          <li>{tr("Click {btn}. All the folders are scanned in one go; files that have no card yet are added as new cards.", { btn: "\u201c" + tr("Scan & Re-link") + "\u201d" })}</li>
        </ol>
        <p className="text-xs text-amber-300/90 mt-2 p-2 rounded-md bg-amber-500/10 border border-amber-500/20" data-testid="relink-tip">
          {tr("Moved a whole library folder in one piece (for example {a} to {b})? It's quicker to open {mf} in the Library, click the pencil next to that folder and browse to its new location.", { a: "K:\\V", b: "L:\\V", mf: "\u201c" + tr("Manage Folders") + "\u201d" })}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={pickFolders} disabled={!!progress || !canRun} data-testid="relink-add-folders-btn"><FolderPlus className="w-4 h-4 mr-2" />{tr("Add folders…")}</Button>
        <Button variant="outline" onClick={addDrives} disabled={!!progress || !canRun} data-testid="relink-add-drives-btn"><HardDrive className="w-4 h-4 mr-2" />{tr("Add my library drives")}</Button>
      </div>

      {targets.length > 0 && (
        <div className="flex flex-wrap gap-1.5" data-testid="relink-targets">
          {targets.map((t, i) => (
            <span key={t} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-secondary border border-border text-xs font-mono" data-testid={`relink-target-${i}`}>
              {t}
              <button type="button" className="p-0.5 rounded-full hover:bg-background text-muted-foreground hover:text-foreground disabled:opacity-40" disabled={!!progress} onClick={() => setTargets((prev) => prev.filter((x) => x !== t))} aria-label={tr("Remove")} data-testid={`relink-target-remove-${i}`}><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
      )}

      <Button onClick={run} disabled={!targets.length || !!progress} data-testid="relink-scan-btn">
        {progress ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Link2 className="w-4 h-4 mr-2" />}
        {progress ? tr("Scanning {i} of {n}: {folder}", { i: progress.i, n: progress.n, folder: nameOf(progress.folder) }) : targets.length > 1 ? tr("Scan & Re-link {n} folders", { n: targets.length }) : tr("Scan & Re-link")}
      </Button>

      {result && (
        <div className="p-2.5 rounded-md bg-secondary border border-border text-xs space-y-1" data-testid="relink-result">
          <p className="font-medium text-foreground">{tr("Files scanned: {n} · Folders: {f}", { n: result.files.toLocaleString(), f: result.folders })}</p>
          {result.relinked > 0 && <p className="text-green-400">{tr("Re-linked:")} {result.relinked.toLocaleString()} {tr("(posters and details kept)")}</p>}
          {result.newFiles > 0 && <p className="text-blue-400">{tr("New files found:")} {result.newFiles.toLocaleString()} {tr("(added to library)")}</p>}
          {result.unchanged > 0 && <p className="text-muted-foreground">{tr("Already correct:")} {result.unchanged.toLocaleString()}</p>}
          {result.orphaned > 0 && <p className="text-amber-400">{tr("Orphaned cards (old path not found):")} {result.orphaned.toLocaleString()}</p>}
          {result.failed.length > 0 && <p className="text-amber-400" data-testid="relink-failed">{tr("No videos found in:")} {result.failed.join(", ")}</p>}
        </div>
      )}
      <p className="text-[10px] text-muted-foreground">
        {tr("Matches by file name or title and year. No files on disk are modified.")}
      </p>
    </div>
  );
}
