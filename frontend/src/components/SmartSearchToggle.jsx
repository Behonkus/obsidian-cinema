import { t } from "@/lib/i18n";
import { Sparkles, Info } from "lucide-react";
import { Portal as HoverCardPortal } from "@radix-ui/react-hover-card";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { tr } from "@/lib/i18n";

const Explainer = ({ tags }) => (
  <div className="space-y-2 text-xs leading-relaxed" data-testid="smart-search-help">
    <p className="font-semibold text-sm flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-primary" /> {tr("Smart Search")}</p>
    <p className="text-muted-foreground">{tr("Describe what happens in a movie instead of its name. Smart Search looks through synopses, taglines, genres and TMDB story tags.")}</p>
    <ul className="space-y-0.5">
      <li>• <span className="text-foreground">shark</span></li>
      <li>• <span className="text-foreground">{tr("fast car movies")}</span> {tr("(also finds racing and chases)")}</li>
      <li>• <span className="text-foreground">{tr("relationships with prisoners")}</span></li>
    </ul>
    <p className="text-muted-foreground">{tr("Best matches come first, and it works offline.")}</p>
    <p className="text-[11px] text-muted-foreground border-t border-border pt-2" data-testid="smart-search-tag-status">
      {tags.running ? `Gathering story tags in the background: ${tags.done} of ${tags.total}` : tags.total ? tr("Story tags are up to date.") : tr("Story tags are gathered for matched titles once a TMDB key is set.")}
    </p>
  </div>
);

export const SmartSearchToggle = ({ on, onToggle, tags }) => (
  <div className="flex items-center gap-0.5 shrink-0">
    <button type="button" onClick={onToggle} aria-pressed={on} data-testid="smart-search-toggle"
      className={`h-6 px-2 rounded-full text-[10px] font-semibold flex items-center gap-1 transition-[background-color,color,box-shadow] duration-200 ${on ? 'bg-primary text-primary-foreground shadow-[0_0_12px_hsl(var(--primary)/0.5)]' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}>
      <Sparkles className="w-3 h-3" /> {t("Smart")}
    </button>
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground transition-colors" aria-label={tr("What is Smart Search?")} data-testid="smart-search-info">
          <Info className="w-3.5 h-3.5" />
        </button>
      </HoverCardTrigger>
      <HoverCardPortal><HoverCardContent align="end" className="w-72 z-[200]"><Explainer tags={tags} /></HoverCardContent></HoverCardPortal>
    </HoverCard>
  </div>
);
