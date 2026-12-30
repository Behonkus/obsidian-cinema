import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { SearchX, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isAbsolutePath } from "@/components/DirectoryDropdowns";
import { tr, trn } from "@/lib/i18n";

const LIB_KEY = "obsidian_cinema_local_movies";
const TRASH_KEY = "obsidian_cinema_trash";
const rootOf = (p) => (String(p).match(/^([A-Za-z]:[\\/]|\\\\[^\\]+\\[^\\]+)/) || [])[1];
const pathsOf = (m) => (Array.isArray(m.parts) && m.parts.length ? m.parts.map((p) => p.file_path) : [m.file_path]);

// Status of one card: ok, broken (path can't exist), missing (drive connected but file gone), offline (drive unplugged)
export async function checkLibrary(movies, onProgress) {
  const api = window.electronAPI;
  const canCheck = !!api?.pathExists;
  const roots = {};
  const out = [];
  for (let i = 0; i < movies.length; i += 40) {
    const chunk = movies.slice(i, i + 40);
    const res = await Promise.all(chunk.map(async (m) => {
      if (m.custom_entry && !m.file_path) return null;
      const paths = pathsOf(m).filter(Boolean);
      if (!paths.length) return null;
      if (paths.some((p) => !isAbsolutePath(p))) return { m, status: "broken" };
      if (!canCheck) return null;
      const root = rootOf(paths[0]);
      if (root && !(root in roots)) roots[root] = api.pathExists(root);
      if (root && !(await roots[root])) return { m, status: "offline" };
      const ok = await Promise.all(paths.map((p) => api.pathExists(p)));
      return ok.every(Boolean) ? null : { m, status: "missing" };
    }));
    res.forEach((r) => r && out.push(r));
    onProgress(Math.min(i + 40, movies.length));
  }
  return out;
}

const MISSING_KEY = "oc_missing_files_ids";
// Last known missing-file card ids (this session), shared with the Tools menu count and the Library notice
export const saveMissing = (ids) => { sessionStorage.setItem(MISSING_KEY, JSON.stringify(ids)); window.dispatchEvent(new Event("oc-missing-files")); };
export const readMissing = () => { try { return JSON.parse(sessionStorage.getItem(MISSING_KEY) || "null"); } catch (e) { return null; } };
export const forgetMissing = (ids) => { const cur = readMissing(); if (cur) saveMissing(cur.filter((id) => !ids.has(id))); };

export const MissingFilesCheck = ({ autoScan = false }) => {
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const canCheck = !!window.electronAPI?.pathExists;

  useEffect(() => {
    // HashRouter (desktop) gives "#/settings#missing-files", BrowserRouter gives "#missing-files"
    if (!autoScan && !window.location.hash.endsWith("#missing-files")) return;
    const t = setTimeout(() => {
      document.getElementById("missing-files")?.scrollIntoView({ behavior: "smooth", block: "center" });
      scan();
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scan = async () => {
    setBusy(true); setConfirm(false);
    const movies = JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
    setState({ done: 0, total: movies.length, results: null });
    const results = await checkLibrary(movies, (done) => setState((s) => ({ ...s, done })));
    setState({ done: movies.length, total: movies.length, results });
    saveMissing(results.filter((r) => r.status !== "offline").map((r) => r.m.id));
    setBusy(false);
  };

  const remove = (ids) => {
    const set = new Set(ids);
    const movies = JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
    const now = Date.now();
    const gone = movies.filter((m) => set.has(m.id)).map((m) => ({ ...m, deleted_at: now }));
    localStorage.setItem(TRASH_KEY, JSON.stringify(gone.concat(JSON.parse(localStorage.getItem(TRASH_KEY) || "[]"))));
    localStorage.setItem(LIB_KEY, JSON.stringify(movies.filter((m) => !set.has(m.id))));
    window.dispatchEvent(new Event("oc-library-updated"));
    setState((s) => ({ ...s, results: s.results.filter((r) => !set.has(r.m.id)) }));
    forgetMissing(set);
    setConfirm(false);
    toast.success(tr("Removed {n} cards. You can bring them back from Recently Deleted for 30 days.", { n: gone.length }));
  };

  const results = state?.results;
  const problems = results ? results.filter((r) => r.status !== "offline") : [];
  const offline = results ? results.length - problems.length : 0;

  return (
    <div className="space-y-3" id="missing-files" data-testid="missing-files-check">
      <p className="text-sm text-muted-foreground">
        {tr("Checks every card in your library and lists the ones whose file can't be found. Cards on drives that are unplugged are not counted as missing.")}
        {!canCheck && " " + tr("In the browser only paths without a drive letter can be checked; the full check runs in the desktop app.")}
      </p>
      <Button variant="outline" onClick={scan} disabled={busy} data-testid="missing-files-scan-btn">
        {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <SearchX className="w-4 h-4 mr-2" />}
        {busy ? tr("Checked {a} of {b}…", { a: state.done.toLocaleString(), b: state.total.toLocaleString() }) : tr("Check all files")}
      </Button>

      {results && problems.length === 0 && (
        <p className="text-xs text-emerald-400 font-medium" data-testid="missing-files-none">
          {tr("Every card points at a file that exists.")}{offline > 0 && " " + tr("{n} cards are on drives that aren't connected right now.", { n: offline })}
        </p>
      )}

      {problems.length > 0 && (
        <div className="space-y-2" data-testid="missing-files-results">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-amber-400 font-medium" data-testid="missing-files-count">
              {trn(problems.length, "card with a missing file", "cards with missing files")}{offline > 0 && " · " + tr("{n} cards are on drives that aren't connected right now.", { n: offline })}
            </p>
            <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setConfirm(true)} data-testid="missing-files-remove-all-btn">
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />{tr("Remove all {n}", { n: problems.length })}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">{tr("Moved these files? Use {s} instead, so the cards keep their posters, ratings and favourites.", { s: "\u201c" + tr("Re-link Moved Files") + "\u201d" })}{" "}
            <button type="button" className="text-primary hover:underline" onClick={() => navigate("/tools/relink")} data-testid="missing-files-open-relink">{tr("Open Re-link Moved Files")}</button>
          </p>
          {confirm && (
            <div className="p-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs space-y-2" data-testid="missing-files-confirm">
              <p>{tr("{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.", { n: problems.length })}</p>
              <div className="flex gap-2">
                <Button size="sm" className="h-7 text-xs" onClick={() => remove(problems.map((r) => r.m.id))} data-testid="missing-files-confirm-btn">{tr("Remove {n} entries", { n: problems.length })}</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setConfirm(false)} data-testid="missing-files-cancel-btn">{tr("Cancel")}</Button>
              </div>
            </div>
          )}
          <div className="space-y-1 max-h-72 overflow-y-auto">
            {problems.slice(0, 300).map(({ m, status }) => (
              <div key={m.id} className="flex items-center gap-2 p-2 rounded-md bg-background border border-border/50 text-xs" data-testid={"missing-file-row-" + m.id}>
                <Badge variant="outline" className={"text-[10px] shrink-0 " + (status === "broken" ? "border-destructive/60 text-destructive" : "border-amber-500/60 text-amber-400")}>
                  {status === "broken" ? tr("Broken path") : tr("File missing")}
                </Badge>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{m.title || m.file_name}</p>
                  <p className="font-mono text-muted-foreground truncate" title={m.file_path}>{m.file_path}</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive shrink-0" onClick={() => remove([m.id])} data-testid={"missing-file-remove-" + m.id}>{tr("Remove")}</Button>
              </div>
            ))}
            {problems.length > 300 && <p className="text-[11px] text-muted-foreground">{tr("Showing the first 300.")}</p>}
          </div>
        </div>
      )}
    </div>
  );
};
