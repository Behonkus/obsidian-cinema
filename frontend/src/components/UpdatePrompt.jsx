import { useEffect, useState } from "react";
import { Download, RefreshCw, Sparkles, ExternalLink, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { ReleaseHighlights } from "./ReleaseHighlights";
import { fetchChangelog, notesToList, releasesBetween, SEEN_KEY, WHATS_NEW_DONE_EVENT } from "@/lib/changelog";
import packageJson from "../../package.json";

const DISMISS_KEY = "obsidian_cinema_update_prompt_dismissed";
const RELEASES_URL = "https://github.com/Behonkus/obsidian-cinema/releases/latest";
let startupChecked = false;

const isElectron = () => typeof window !== "undefined" && window.electronAPI?.isElectron?.();

const buildReleases = async (current, info) => {
  const fromServer = releasesBetween(await fetchChangelog(), current, info.version);
  if (fromServer.length) return fromServer;
  const notes = notesToList(info.releaseNotes);
  return [{ version: info.version, highlights: notes.length ? notes : ["Bug fixes and improvements"] }];
};

export default function UpdatePrompt() {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(null);
  const [current, setCurrent] = useState("");
  const [releases, setReleases] = useState([]);
  const [phase, setPhase] = useState("available");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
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
    const show = (data) => {
      setInfo(data);
      if (sessionStorage.getItem(DISMISS_KEY) !== data.version) setOpen(true);
    };
    const unsubscribe = api.onUpdateStatus(({ status, data }) => {
      if (status === "available" && data) { setPhase("available"); show(data); }
      else if (status === "downloading") { setPhase("downloading"); setProgress(data?.percent || 0); }
      else if (status === "downloaded") setPhase("downloaded");
      else if (status === "error") setPhase((p) => { if (p === "downloading") setErrorMsg(data?.message || ""); return p === "downloading" ? "error" : p; });
    });
    api.getUpdateStatus().then((s) => {
      if (!s?.updateAvailable) return;
      setPhase(s.isDownloaded ? "downloaded" : s.isDownloading ? "downloading" : "available");
      setProgress(s.downloadProgress || 0);
      show(s.updateAvailable);
    });
    if (!startupChecked) {
      startupChecked = true;
      setTimeout(() => api.checkForUpdates().catch(() => {}), 5000);
    }
    return () => typeof unsubscribe === "function" && unsubscribe();
  }, []);

  useEffect(() => {
    if (info && current) buildReleases(current, info).then(setReleases);
  }, [info, current]);

  const later = () => {
    if (info) sessionStorage.setItem(DISMISS_KEY, info.version);
    setOpen(false);
  };

  const startDownload = async () => {
    setPhase("downloading");
    const res = await window.electronAPI.downloadUpdate().catch((e) => ({ status: "error", message: e?.message }));
    if (res?.status === "error") { setErrorMsg(res.message || ""); setPhase("error"); }
  };
  const openDownloadPage = () => window.electronAPI.openExternal(RELEASES_URL);

  if (!info) return null;

  return (
    <Dialog open={open && whatsNewDone} onOpenChange={(o) => (o ? setOpen(true) : later())}>
      <DialogContent className="sm:max-w-lg" data-testid="update-prompt-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="update-prompt-title">
            <Sparkles className="w-5 h-5 text-primary" /> A new version is available
          </DialogTitle>
          <DialogDescription data-testid="update-prompt-versions">
            v{info.version} is ready{current ? ` — you're on v${current}` : ""}. Here's what's new:
          </DialogDescription>
        </DialogHeader>
        <ReleaseHighlights releases={releases} testId="update-prompt-highlights" />
        {phase === "downloading" && (
          <div className="space-y-1" data-testid="update-prompt-progress">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground text-right">{Math.round(progress)}%</p>
          </div>
        )}
        {phase === "error" && (
          <div className="flex gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200" data-testid="update-prompt-error">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
            <p>The update couldn't download automatically. Download v{info.version} from the release page instead, then run the installer — your library and settings are kept.{errorMsg ? <span className="block opacity-60 mt-1">{errorMsg}</span> : null}</p>
          </div>
        )}
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={later} data-testid="update-prompt-later-btn">Later</Button>
          {phase === "available" && (
            <Button onClick={startDownload} data-testid="update-prompt-download-btn">
              <Download className="w-4 h-4 mr-2" /> Download update
            </Button>
          )}
          {phase === "downloading" && (
            <Button disabled data-testid="update-prompt-downloading-btn">
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Downloading…
            </Button>
          )}
          {phase === "error" && (
            <Button onClick={openDownloadPage} data-testid="update-prompt-open-download-btn">
              <ExternalLink className="w-4 h-4 mr-2" /> Open download page
            </Button>
          )}
          {phase === "downloaded" && (
            <Button onClick={() => window.electronAPI.installUpdate()} data-testid="update-prompt-install-btn">
              <RefreshCw className="w-4 h-4 mr-2" /> Restart & update
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
