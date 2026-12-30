import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { readMissing } from "@/components/MissingFilesCheck";
import { t } from "@/lib/i18n";
import {
  Wrench, ChevronDown, CheckSquare, FilePlus2, FileDown, Sparkles, Wand2, Pause,
  AlertTriangle, Layers, FileEdit, Loader2, ScanSearch, FolderPlus,
 Tags, Library, Copy, FolderSync, Link2, SearchX, FolderArchive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HelpLink } from "@/components/HelpLink";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function Item({ icon: Icon, label, hint, count, tone, onSelect, disabled, testid, spin }) {
  return (
    <DropdownMenuItem onSelect={onSelect} disabled={disabled} title={typeof hint === 'string' ? hint : undefined} className="group flex items-start gap-2.5 cursor-pointer py-1.5" data-testid={testid}>
      <Icon className={'w-4 h-4 mt-0.5 shrink-0 ' + (tone || 'opacity-70') + (spin ? ' animate-spin' : '')} />
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-tight">{label}</p>
        {hint && <p className="hidden group-data-[highlighted]:block text-[11px] text-muted-foreground group-data-[highlighted]:text-current group-data-[highlighted]:opacity-80 leading-snug mt-0.5">{hint}</p>}
      </div>
      {count > 0 && <span className={'text-[10px] font-semibold tabular-nums px-1.5 rounded-full ' + (tone ? 'bg-amber-500/15 text-amber-300' : 'bg-secondary')}>{count.toLocaleString()}</span>}
    </DropdownMenuItem>
  );
}

// Every occasional library action, grouped in one menu
export const LibraryTools = (p) => {
  const [missing, setMissing] = useState(() => readMissing()?.length || 0);
  useEffect(() => {
    const on = () => setMissing(readMissing()?.length || 0);
    window.addEventListener("oc-missing-files", on);
    return () => window.removeEventListener("oc-missing-files", on);
  }, []);
  const attention = p.needsReview + p.multipart + p.mismatches + missing;
  const navigate = useNavigate();
  const go = (tool) => navigate(`/tools/${tool}`);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="relative gap-1.5 h-9 rounded-full px-4 border-border/70 hover:border-primary/60 transition-colors" title={t("Tools")} data-testid="library-tools-btn">
          <Wrench className="w-4 h-4" />
          <span className="text-xs oc-btn-label">{t("Tools")}</span>
          <ChevronDown className="w-3 h-3 opacity-70" />
          {attention > 0 && (
            <span className="oc-attn absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center" data-testid="library-tools-badge">
              {attention > 99 ? '99+' : attention}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-[75vh] overflow-y-auto" data-testid="library-tools-menu">
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("Add to library")}</DropdownMenuLabel>
        <Item icon={FolderPlus} tone="text-primary" label={t("Add folder…")} hint={t("Add a folder of movies or shows from any drive or network share")} onSelect={p.onAddFolder} testid="add-folder-btn" />
        <Item icon={FilePlus2} label={t("Add files…")} hint={t("Pick single video files, e.g. one film in Downloads")} onSelect={p.onAddFiles} testid="add-files-btn" />
        <DropdownMenuSeparator />
        <DropdownMenuLabel className={'text-[11px] uppercase tracking-wider ' + (attention > 0 ? 'text-amber-400' : 'text-muted-foreground')}>{t("Needs your attention")}</DropdownMenuLabel>
        {attention > 0 && (
          <>
            {p.needsReview > 0 && <Item icon={AlertTriangle} tone="text-amber-400" label={p.reviewActive ? t("Show all titles") : t("Check uncertain matches")} hint={t("Titles whose match should be double-checked")} count={p.needsReview} onSelect={p.onToggleReview} testid="needs-review-filter-btn" />}
            {p.multipart > 0 && <Item icon={Layers} tone="text-amber-400" label={t("Combine multi-part titles")} hint={t("Files that look like parts of one title")} count={p.multipart} onSelect={p.onMultipart} testid="multipart-suggest-btn" />}
            {p.mismatches > 0 && <Item icon={FileEdit} tone="text-amber-400" label={t("File names with a different year")} hint={t("Rename files to match the correct year")} count={p.mismatches} onSelect={p.onMismatches} testid="year-mismatch-chip" />}
          </>
        )}
        <Item icon={SearchX} tone={missing > 0 ? "text-amber-400" : undefined} label={t("Find cards with missing files")} hint={t("List cards whose file can't be found")} count={missing} onSelect={() => go(missing > 0 ? "missing-files?scan=1" : "missing-files")} testid="tools-missing-files-btn" />
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center justify-between">{t("Metadata")} <HelpLink chapter="updating" label={t("Metadata tools")} /></DropdownMenuLabel>
        <Item icon={p.filling ? Loader2 : Wand2} spin={p.filling} label={p.fillLabel || (p.missingInfo ? t("Fill in missing info") : t("All info filled in"))}
          hint={`${t('Posters, cast & details, ratings, years and genres in one go')}${p.missingSummary.posters ? ' · ' + p.missingSummary.posters + ' ' + t('posters') : ''}${p.missingSummary.details ? ' · ' + p.missingSummary.details + ' ' + t('details') : ''}`}
          count={p.missingInfo} onSelect={p.onFillMissing} disabled={p.filling || !p.missingInfo} testid="fill-missing-btn" />
        {p.hasTitles && <Item icon={Tags} label={t("Manage genres")} hint={t("Create, rename, merge or remove genres, and add one to many titles at once")} onSelect={p.onGenres} testid="genre-manager-btn" />}
        {p.hasTitles && <Item icon={Library} tone="text-amber-400" label={t("Franchise Vault")}
          hint={p.franchiseScan && p.franchiseScan.running ? t('Finding your franchises… {done} of {total} titles checked', { done: p.franchiseScan.done, total: p.franchiseScan.total }) : t("Sequels, prequels and series you own, what's missing, and watching them in order")}
          count={p.franchiseCount || undefined} onSelect={p.onFranchises} testid="franchise-vault-btn" />}
        {p.matchHelperCount > 0 && <Item icon={ScanSearch} tone="text-primary" label={t("Match Helper")} hint={t("Why titles found no match, likely matches, retry all, or custom entries")} count={p.matchHelperCount} onSelect={p.onMatchHelper} testid="match-helper-btn" />}
        {p.showAutoFill && (
          <Item
            icon={p.bgEnrich ? Loader2 : (p.autoEnrich ? Sparkles : Pause)}
            spin={!!p.bgEnrich}
            tone={p.autoEnrich ? 'text-emerald-400' : undefined}
            label={<span data-testid="auto-enrich-status">{p.bgEnrich ? t('Auto-filling {done}/{total}', { done: p.bgEnrich.done, total: p.bgEnrich.total }) : (p.autoEnrich ? t("Auto-fill on") : t("Auto-fill paused"))}</span>}
            hint={p.autoEnrich ? t("New files are matched and filled in quietly. Click to pause.") : t("Click to fill in missing details in the background")}
            onSelect={(e) => { e.preventDefault(); p.onToggleAutoFill(); }}
            testid="auto-enrich-toggle"
          />
        )}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("Library")}</DropdownMenuLabel>
        {p.hasTitles && <Item icon={CheckSquare} label={t("Select titles")} hint={t("Pick several titles to move them to another category")} onSelect={p.onSelect} testid="select-mode-btn" />}
        {p.hasTitles && <Item icon={FileDown} label={t("Export list as PDF")} hint={t("Print or share what's currently shown")} onSelect={p.onPdf} testid="pdf-export-trigger" />}
        <Item icon={Copy} label={t("Duplicate Detection")} hint={t("Find titles that appear more than once")} onSelect={() => go("duplicates")} testid="tools-duplicates-btn" />
        <Item icon={FolderSync} label={t("Update library automatically")} hint={t("Keep the library in step with your folders, with Quiet start")} onSelect={() => go("auto-update")} testid="tools-auto-update-btn" />
        <Item icon={Link2} label={t("Re-link Moved Files")} hint={t("Point cards at files you moved or renamed, keeping their posters")} onSelect={() => go("relink")} testid="tools-relink-btn" />
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("Backup & Restore")}</DropdownMenuLabel>
        <Item icon={FolderArchive} label={t("Backup & Restore")} hint={t("Save your library to a file or restore an automatic backup")} onSelect={() => go("backups")} testid="tools-backups-btn" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
