import { useState } from "react";
import { FolderSync } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getAutoUpdateLibrary, setAutoUpdateLibrary, getQuietStart, setQuietStart } from "@/lib/autoUpdateLibrary";
import { tr } from "@/lib/i18n";

// Settings switch: scan folders on start and pick up new files automatically
export const AutoUpdateLibrarySetting = () => {
  const [on, setOn] = useState(getAutoUpdateLibrary);
  const toggle = (v) => { setOn(v); setAutoUpdateLibrary(v); };
  const [quiet, setQuiet] = useState(getQuietStart);
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-3 mb-3" data-testid="auto-update-library-setting">
      <FolderSync className="w-4 h-4 mt-0.5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{tr("Update library automatically")}</p>
        <p className="text-xs text-muted-foreground">{tr("Checks your folders each time the app opens, waiting until you pause clicking for a few seconds, and adds new files the moment you drop them in. Titles on disconnected drives are never removed.")}</p>
        {on && (
          <label className="mt-2 flex items-center gap-2 text-xs cursor-pointer w-fit" data-testid="quiet-start-setting">
            <Switch checked={quiet} onCheckedChange={(v) => { setQuiet(v); setQuietStart(v); }} className="scale-75 -ml-1" data-testid="quiet-start-switch" />
            <span><span className="font-medium">{tr("Quiet start")}</span> <span className="text-muted-foreground">{tr("— wait a minute after opening before checking, so the app is ready instantly")}</span></span>
          </label>
        )}
      </div>
      <Switch checked={on} onCheckedChange={toggle} data-testid="auto-update-library-switch" />
    </div>
  );
};
