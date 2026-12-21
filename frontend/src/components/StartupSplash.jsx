import { Film } from "lucide-react";
import { tr } from "@/lib/i18n";

// Same look as the splash in public/index.html, so start-up goes splash -> library without a blank or a jump
export const StartupSplash = () => (
  <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-[18px] bg-[#0a0a0a] text-[#f5f5f5]" data-testid="startup-splash">
    <Film className="w-14 h-14 text-primary" strokeWidth={1.6} style={{ filter: "drop-shadow(0 0 18px hsla(347,77%,50%,.55))" }} />
    <div className="text-[26px] font-bold font-[Outfit] tracking-tight">Obsidian Cinema</div>
    <div className="w-40 h-[3px] rounded bg-[#222] overflow-hidden"><div className="oc-splash-bar w-[40%] h-full rounded bg-primary" /></div>
    <div className="text-[13px] text-[#9ca3af]">{tr("Opening your library…")}</div>
  </div>
);
