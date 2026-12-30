import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Copy, FolderSync, Link2, SearchX, FolderArchive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HelpLink } from "@/components/HelpLink";
import { DuplicateDetector } from "@/components/tools/DuplicateDetector";
import { RelinkPanel } from "@/components/tools/RelinkPanel";
import { BackupRestorePanel } from "@/components/tools/BackupRestorePanel";
import { MissingFilesCheck } from "@/components/MissingFilesCheck";
import { AutoUpdateLibrarySetting } from "@/components/AutoUpdateLibrarySetting";
import { tr } from "@/lib/i18n";

// One page per maintenance tool, opened from the Library's Tools menu
export const TOOLS = {
  duplicates: { icon: Copy, title: "Duplicate Detection", intro: "Finds titles that appear more than once, so you can merge or remove the extras. Files on disk are never touched.", body: () => <DuplicateDetector /> },
  "auto-update": { icon: FolderSync, title: "Update library automatically", intro: "Keep the library in step with your folders as files are added or removed, and choose whether startup waits until the app has settled.", body: () => <AutoUpdateLibrarySetting /> },
  relink: { icon: Link2, title: "Re-link Moved Files", body: () => <RelinkPanel /> },
  "missing-files": { icon: SearchX, title: "Find cards with missing files", body: (q) => <MissingFilesCheck autoScan={q.get("scan") === "1"} /> },
  backups: { icon: FolderArchive, title: "Backup & Restore", help: "backups", body: () => <BackupRestorePanel showTitle={false} /> },
};

export default function ToolPage() {
  const { tool } = useParams();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const t = TOOLS[tool];
  if (!t) return <Navigate to="/" replace />;
  const Icon = t.icon;
  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl" data-testid={`tool-page-${tool}`}>
      <Button variant="ghost" size="sm" className="-ml-2 mb-3 gap-1.5 text-muted-foreground hover:text-foreground" onClick={() => navigate("/")} data-testid="tool-page-back-btn">
        <ArrowLeft className="w-4 h-4" /> {tr("Back to Library")}
      </Button>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-3xl md:text-4xl font-bold font-[Outfit] tracking-tight flex items-center gap-3" data-testid="tool-page-title">
          <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-primary" /></span>
          {tr(t.title)}
          {t.help && <HelpLink chapter={t.help} label={tr("Backups and restoring")} />}
        </h1>
        {t.intro && <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{tr(t.intro)}</p>}
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="bg-card border-border">
          <CardContent className="p-4 md:p-5">{t.body(query)}</CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
