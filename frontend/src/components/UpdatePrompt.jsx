import { useEffect, useState } from "react";
import { RefreshCw, Sparkles, ExternalLink, AlertTriangle, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { ReleaseHighlights } from "./ReleaseHighlights";
import { fetchChangelog, notesToList, releasesBetween, SEEN_KEY, WHATS_NEW_DONE_EVENT } from "@/lib/changelog";
import packageJson from "../../package.json";
import { tr } from "@/lib/i18n";

const DISMISS_KEY = "obsidian_cinema_update_prompt_dismissed";
const RECHECK_MS = 6 * 60 * 60 * 1000;
const RELEASES_URL = "https://github.com/Behonkus/obsidian-cinema/releases/latest";
let startupChecked = false;

const isElectron = () => typeof window !== "undefined" && window.electronAPI?.isElectron?.();

const buildReleases = async (current, info) => {
  const fromServer = releasesBetween(await fetchChangelog(), current, info.version);
  if (fromServer.length) return fromServer;
  const notes = notesToList(info.releaseNotes);
  return [{ version: info.version, highlights: notes.length ? notes : ["Bug fixes and improvements"] }];
};

// Updates download quietly; a small notice offers "Restart to update" once ready (else installs on close)
export default function UpdatePrompt() {
  const [info, setInfo] = useState(null);
  const [current, setCurrent] = useState("");
  const [releases, setReleases] = useState([]);
  const [phase, setPhase] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [notesOpen, setNotesOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [whatsNewDone, setWhatsNewDone] = useState(false);

  useEffect(() => {
    if (!isElectron()) return;
    const markDone = () => setWhatsNewDone(true);
    if (localStorage.getItem(SEEN_KEY) === packageJson.version) markDone();
    window.addEventListener(WHATS_NEW_DONE_EVENT, markDone);
    return () => window.removeEventListener(WHATS_NEW_DONE_EVENT, markDone);
  }, []);

  useEffect(() => {
    if (!isElectron()) return;
    const api = window.electronAPI;
    api.getAppVersion().then(setCurrent);
    const ready = (data) => {
      if (data) setInfo((i) => ({ ...i, ...data }));
      setPhase("downloaded");
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === (data?.version || ""));
    };
    const unsubscribe = api.onUpdateStatus(({ status, data }) => {
      if (status === "available" && data) { setInfo(data); setPhase("downloading"); }
      else if (status === "downloading") setPhase("downloading");
      else if (status === "downloaded") ready(data);
      else if (status === "error") setPhase((p) => { if (p === "downloading") setErrorMsg(data?.message || ""); return p === "downloading" ? "error" : p; });
    });
    api.getUpdateStatus().then((s) => {
      if (!s?.updateAvailable) return;
      setInfo(s.updateAvailable);
      if (s.isDownloaded) ready(s.updateAvailable);
      else setPhase("downloading");
    });
    if (!startupChecked) {
      startupChecked = true;
      setTimeout(() => api.checkForUpdates().catch(() => {}), 5000);
      // Keep checking while the app stays open, so long sessions still get new versions
      setInterval(() => {
        api.getUpdateStatus().then((st) => { if (!st?.isDownloaded && !st?.isDownloading) api.checkForUpdates().catch(() => {}); }).catch(() => {});
      }, RECHECK_MS);
    }
    return () => typeof unsubscribe === "function" && unsubscribe();
  }, []);

  useEffect(() => {
    if (info?.version && current) buildReleases(current, info).then(setReleases);
  }, [info, current]);

  if (!info || !whatsNewDone) return null;

  const later = () => { sessionStorage.setItem(DISMISS_KEY, info.version); setDismissed(true); setNotesOpen(false); };
  const restart = () => window.electronAPI.installUpdate();

  if (phase === "error") return <UpdateErrorDialog info={info} current={current} errorMsg={errorMsg} onClose={() => setPhase("idle")} />;
  if (phase !== "downloaded") return null;

  return (
    <>
      {!dismissed && (
        <div className="fixed bottom-10 right-5 z-[60] w-80 rounded-xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl p-4 animate-in slide-in-from-bottom-4 fade-in duration-300" data-testid="update-ready-notice">
          <button type="button" onClick={later} className="absolute top-2 right-2 p-1 rounded text-muted-foreground hover:text-foreground" aria-label={tr("Later")} data-testid="update-ready-dismiss">
            <X className="w-4 h-4" />
          </button>
          <p className="text-sm font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> v{info.version} is ready</p>
          <p className="text-xs text-muted-foreground mt-1">{tr("Restart now to update, or it installs next time you close the app.")}</p>
          <div className="flex gap-2 mt-3">
            <Button size="sm" onClick={restart} data-testid="update-ready-restart-btn"><RefreshCw className="w-3.5 h-3.5 mr-1.5" /> {tr("Restart to update")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setNotesOpen(true)} data-testid="update-ready-notes-btn">{tr("What's new")}</Button>
          </div>
        </div>
      )}
      <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
        <DialogContent className="sm:max-w-lg" data-testid="update-prompt-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" data-testid="update-prompt-title"><Sparkles className="w-5 h-5 text-primary" /> v{info.version} is ready</DialogTitle>
            <DialogDescription data-testid="update-prompt-versions">{current ? `You're on v${current}. ` : ""}Here's what's new:</DialogDescription>
          </DialogHeader>
          <ReleaseHighlights releases={releases} testId="update-prompt-highlights" />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={later} data-testid="update-prompt-later-btn">{tr("Later")}</Button>
            <Button onClick={restart} data-testid="update-prompt-install-btn"><RefreshCw className="w-4 h-4 mr-2" /> {tr("Restart to update")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const UpdateErrorDialog = ({ info, current, errorMsg, onClose }) => (
  <Dialog open onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="sm:max-w-lg" data-testid="update-prompt-dialog">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" /> v{info.version} is available</DialogTitle>
        <DialogDescription>{current ? `You're on v${current}.` : ""}</DialogDescription>
      </DialogHeader>
      <div className="flex gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200" data-testid="update-prompt-error">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
        <p>{tr("The update couldn't download automatically. Download v")}{info.version} from the release page instead, then run the installer — your library and settings are kept.{errorMsg ? <span className="block opacity-60 mt-1">{errorMsg}</span> : null}</p>
      </div>
      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onClose} data-testid="update-prompt-later-btn">{tr("Later")}</Button>
        <Button onClick={() => window.electronAPI.openExternal(RELEASES_URL)} data-testid="update-prompt-open-download-btn"><ExternalLink className="w-4 h-4 mr-2" /> {tr("Open download page")}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
