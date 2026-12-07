import { useState } from "react";
import { FolderSync } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getAutoUpdateLibrary, setAutoUpdateLibrary } from "@/lib/autoUpdateLibrary";

// Settings switch: scan folders on start and pick up new files automatically
export const AutoUpdateLibrarySetting = () => {
  const [on, setOn] = useState(getAutoUpdateLibrary);
  const toggle = (v) => { setOn(v); setAutoUpdateLibrary(v); };
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-3 mb-3" data-testid="auto-update-library-setting">
      <FolderSync className="w-4 h-4 mt-0.5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">Update library automatically</p>
        <p className="text-xs text-muted-foreground">Checks your folders each time the app opens and adds new files the moment you drop them in. Titles on disconnected drives are never removed.</p>
      </div>
      <Switch checked={on} onCheckedChange={toggle} data-testid="auto-update-library-switch" />
    </div>
  );
};
