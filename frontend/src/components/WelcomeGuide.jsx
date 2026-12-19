import { motion } from "framer-motion";
import { Film, FolderOpen, ScanSearch, Network, MousePointerClick, FileVideo, FolderSync } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HelpLink } from "@/components/HelpLink";
import { tr } from "@/lib/i18n";

const STEPS = [
  { icon: Film, title: "Choose the type", text: "Tell us what's in the folder: Movies, TV Shows, Documentaries or Animations. TV shows become one card per show, with every season inside." },
  { icon: FolderOpen, title: "Pick your folder", text: "Open Tools › Add folder… (or the Add your first folder button) and choose a drive, type a path (e.g. E:\\TV Shows), or use \"Choose with Windows…\". Every subfolder is included." },
  { icon: ScanSearch, title: "Scan and watch posters appear", text: "Hit Scan. Your files are matched with TMDB and posters, cast and ratings fill in automatically." },
];

// Three-step guide shown while the library is empty
export const WelcomeGuide = ({ addFolderButton }) => (
  <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-8 md:p-10 space-y-8" data-testid="welcome-guide">
    <div className="space-y-2 max-w-xl">
      <p className="text-xs uppercase tracking-[0.2em] text-primary">{tr("Welcome to Obsidian Cinema")}</p>
      <h2 className="text-2xl md:text-3xl font-bold font-[Outfit] flex items-center gap-2">{tr("Add your first folder in three steps")} <HelpLink chapter="adding" label={tr("Adding your collection")} /></h2>
      <p className="text-sm text-muted-foreground">{tr("Point Obsidian Cinema at the movie files you already own and it turns them into a poster wall.")}</p>
    </div>

    <ol className="grid md:grid-cols-3 gap-4">
      {STEPS.map((s, i) => (
        <motion.li
          key={s.title}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.12 }}
          className="relative rounded-xl border border-border/60 bg-background/50 p-5 space-y-2"
          data-testid={`welcome-step-${i + 1}`}
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-primary/15 text-primary text-sm font-bold flex items-center justify-center">{i + 1}</span>
            <s.icon className="w-5 h-5 text-primary/80" />
          </div>
          <p className="font-semibold">{s.title}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
        </motion.li>
      ))}
    </ol>

    <div className="flex flex-wrap items-center gap-3" data-testid="welcome-actions">
      {addFolderButton}
    </div>

    <div className="grid md:grid-cols-2 gap-3 text-sm">
      <div className="flex gap-3 rounded-lg bg-secondary/40 p-3" data-testid="welcome-tip-drag">
        <MousePointerClick className="w-4 h-4 mt-0.5 text-primary shrink-0" />
        <p className="text-muted-foreground"><span className="text-foreground font-medium">{tr("Tip:")}</span> {tr("you can also drag a folder from Windows Explorer and drop it anywhere on this page.")}</p>
      </div>
      <div className="flex gap-3 rounded-lg bg-secondary/40 p-3" data-testid="welcome-tip-network">
        <Network className="w-4 h-4 mt-0.5 text-primary shrink-0" />
        <p className="text-muted-foreground"><span className="text-foreground font-medium">{tr("Network drive missing?")}</span> {tr("Open Obsidian Cinema normally, not with \"Run as administrator\" — Windows hides mapped network drives from apps run as administrator. You can also type the network path, e.g. \\\\NAS\\Movies.")}</p>
      </div>
      <div className="flex gap-3 rounded-lg bg-secondary/40 p-3" data-testid="welcome-tip-autoupdate">
        <FolderSync className="w-4 h-4 mt-0.5 text-primary shrink-0" />
        <p className="text-muted-foreground"><span className="text-foreground font-medium">{tr("Adding more later?")}</span> {tr("Just drop new files into your library folders — they appear automatically, no need to add the folder again.")}</p>
      </div>
      <div className="flex gap-3 rounded-lg bg-secondary/40 p-3" data-testid="welcome-tip-naming">
        <FileVideo className="w-4 h-4 mt-0.5 text-primary shrink-0" />
        <p className="text-muted-foreground"><span className="text-foreground font-medium">{tr("Name files for the best matches:")}</span> <code className="text-foreground/90">Movie Title (2019).mkv</code> {tr("for films,")} <code className="text-foreground/90">Show Name S01E02.mkv</code> {tr("for episodes.")}</p>
      </div>
    </div>
  </div>
);
