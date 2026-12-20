import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLatestRelease, downloadLabel, formatSize } from "@/lib/latestRelease";
import { Download, FolderOpen, MousePointer, Shield, CheckCircle2, X } from "lucide-react";
import { tr } from "@/lib/i18n";

export function DownloadGuideModal({ open, onClose, onDownload }) {
  const rel = useLatestRelease();
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const handleDownload = () => {
    setDownloading(true);
    onDownload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="download-guide-modal">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-background border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 pb-0 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {downloading ? tr("Download Started!") : tr("Download Obsidian Cinema")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {downloading
                ? tr("Your installer is downloading now. Here's how to install it:")
                : tr("One-click installer for Windows 10/11")
              }
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="shrink-0 -mr-2 -mt-2" data-testid="close-download-guide">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {!downloading ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium" data-testid="download-version">{tr("Windows Installer (.zip)")}{rel ? ` · v${rel.version}` : ""}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tr("Downloads a zip file containing the installer. Just extract and run!")}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white gap-2"
              onClick={handleDownload}
              data-testid="download-start-btn"
            >
              <Download className="w-5 h-5" />
              {downloadLabel(rel, tr("Download Installer"))}
            </Button>
            <p className="text-[11px] text-center text-muted-foreground" data-testid="download-file-info">
              Windows 10/11 (64-bit){rel && rel.size_bytes ? ` · ${formatSize(rel.size_bytes)}` : ""}
            </p>
            {rel && rel.file_name && (
              <div className="rounded-lg border border-border bg-secondary/20 p-3 text-[11px] text-muted-foreground space-y-1" data-testid="download-official-file">
                <p className="flex items-center gap-1.5 text-foreground"><Shield className="w-3.5 h-3.5 text-green-400" /> {tr("How to know it's the real installer")}</p>
                <p>{tr("The file is called")} <span className="font-mono text-foreground">{rel.file_name}</span> {tr("and comes from")} <span className="font-mono text-foreground">{tr("github.com/Behonkus/obsidian-cinema")}</span>.</p>
                {rel.sha256 && (
                  <p className="break-all">{tr("SHA-256:")} <span className="font-mono">{rel.sha256}</span>{" "}
                    <button type="button" className="text-primary hover:underline" onClick={() => { navigator.clipboard.writeText(rel.sha256); setCopied(true); }} data-testid="download-copy-sha">{copied ? tr("copied") : tr("copy")}</button>
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-3">
            <Step
              number="1"
              icon={FolderOpen}
              title={tr("Find the downloaded file")}
              desc={`Check your Downloads folder. The file is named ${(rel && rel.file_name) || "Obsidian-Cinema-Setup-v….zip"}`}
              active
            />
            <Step
              number="2"
              icon={MousePointer}
              title={tr("Extract the zip file")}
              desc={tr("Right-click the .zip file and select 'Extract All...' then click 'Extract'. This opens a folder with the installer inside.")}
            />
            <Step
              number="3"
              icon={Shield}
              title={tr("Run the installer")}
              desc={tr("Double-click the .exe file inside the extracted folder. Follow the setup wizard — click 'Install' and wait a few seconds.")}
            />
            <Step
              number="4"
              icon={CheckCircle2}
              title={tr("You're all set!")}
              desc={tr("Obsidian Cinema will appear on your desktop and Start menu. Open it and add your movie folders to get started.")}
              last
            />
            <div className="pt-2 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={onClose} data-testid="download-guide-done-btn">
                {tr("Got it")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Step({ number, icon: Icon, title, desc, active, last }) {
  return (
    <div className="flex items-start gap-3" data-testid={'download-step-' + number}>
      <div className="flex flex-col items-center">
        <div className={
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold " +
          (active
            ? tr("bg-primary text-primary-foreground")
            : tr("bg-secondary text-muted-foreground")
          )
        }>
          {number}
        </div>
        {!last && <div className="w-px h-6 bg-border mt-1" />}
      </div>
      <div className="pb-2">
        <p className="text-sm font-medium flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-muted-foreground" /> {title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
