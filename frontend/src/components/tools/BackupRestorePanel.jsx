import { useState, useEffect } from "react";
import { CheckCircle, Save, Download, FolderArchive, Upload, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { tr, trn, LOCALE } from "@/lib/i18n";
import { saveBackup, listBackups, restoreBackup as restoreFromBackup, backupsAvailable, backupWhen as backupWhenRaw } from "@/lib/backups";
const backupWhen = (t) => backupWhenRaw(t, tr);

// Backup & Restore: export/import a file and the rolling automatic backups
export function BackupRestorePanel({ showTitle = true }) {
  const [backups, setBackups] = useState([]);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(null);
  const [lastExportDate, setLastExportDate] = useState(() => localStorage.getItem('obsidian_cinema_last_export') || null);
  const [importStep, setImportStep] = useState(null); // null, 'select', 'preview', 'done'
  const [importData, setImportData] = useState(null);
  // Load backup list
  const loadBackups = async () => {
    setBackups(await listBackups());
  };
  useEffect(() => {
    const onUpdate = () => { listBackups().then(setBackups); };
    window.addEventListener('oc-backups-updated', onUpdate);
    return () => window.removeEventListener('oc-backups-updated', onUpdate);
  }, []);

  // Backup Now: one more copy in the rolling set (the newest 5 are kept)
  const createBackup = async () => {
    const ok = await saveBackup('manual');
    loadBackups();
    return ok;
  };

  // Restore from backup (file system or legacy localStorage)
  const restoreBackup = async (name) => {
    try {
      if (!(await restoreFromBackup(name))) { toast.error(tr("No backup found to restore")); return; }
      toast.success(tr("Restored from backup. Reloading..."));
      setShowRestoreConfirm(null);
      setTimeout(function() { window.location.reload(); }, 1000);
    } catch (e) {
      toast.error(tr("Failed to restore backup"));
    }
  };

  // Export backup to file
  const exportBackup = () => {
    var movies = localStorage.getItem('obsidian_cinema_local_movies') || '[]';
    var dirs = localStorage.getItem('obsidian_cinema_local_dirs') || '[]';
    var collections = localStorage.getItem('obsidian_cinema_collections') || '[]';
    var trash = localStorage.getItem('obsidian_cinema_trash') || '[]';
    var tmdb = localStorage.getItem('obsidian_cinema_tmdb_key') || '';
    var theme = localStorage.getItem('obsidian_cinema_theme') || '';
    var gridSize = localStorage.getItem('obsidian_cinema_grid_size') || '';
    var sortBy = localStorage.getItem('obsidian_cinema_sort_by') || '';
    var favorites = localStorage.getItem('obsidian_cinema_favorites') || '[]';
    var activity = localStorage.getItem('obsidian_cinema_activity') || '{}';
    var snapshot = {
      date: new Date().toISOString(),
      version: 'obsidian_cinema_backup_v1',
      data: { movies: movies, dirs: dirs, collections: collections, trash: trash, tmdb: tmdb, theme: theme, gridSize: gridSize, sortBy: sortBy, favorites: favorites, activity: activity }
    };
    var blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    var now = new Date();
    var pad = function(n) { return n < 10 ? '0' + n : '' + n; };
    var dateStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + '_' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
    var fileName = 'obsidian-cinema-backup-' + dateStr + '.json';
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    var now = new Date().toISOString();
    localStorage.setItem('obsidian_cinema_last_export', now);
    setLastExportDate(now);
    toast.success(tr("Backup saved to your Downloads folder as \"") + fileName + '"');
  };

  // Import backup — guided flow
  const startImport = () => {
    setImportStep('select');
    setImportData(null);
  };

  const handleFileSelect = () => {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var snapshot = JSON.parse(ev.target.result);
          if (!snapshot.data || !snapshot.data.movies) {
            toast.error(tr("This file is not a valid Obsidian Cinema backup"));
            return;
          }
          var movieCount = 0;
          var colCount = 0;
          try { movieCount = JSON.parse(snapshot.data.movies).length; } catch (e) {}
          try { colCount = JSON.parse(snapshot.data.collections).length; } catch (e) {}
          setImportData({
            snapshot: snapshot,
            fileName: file.name,
            date: snapshot.date ? new Date(snapshot.date).toLocaleDateString() + ' ' + new Date(snapshot.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : 'Unknown',
            movieCount: movieCount,
            collectionCount: colCount,
            hasTrash: snapshot.data.trash && snapshot.data.trash !== '[]',
            hasTheme: !!snapshot.data.theme,
          });
          setImportStep('preview');
        } catch (err) {
          toast.error(tr("Could not read this file. Make sure it is an Obsidian Cinema backup (.json)"));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const confirmImport = () => {
    if (!importData || !importData.snapshot) return;
    try {
      var d = importData.snapshot.data;
      if (d.movies) localStorage.setItem('obsidian_cinema_local_movies', d.movies); window.dispatchEvent(new Event('oc-library-updated'));
      if (d.dirs) localStorage.setItem('obsidian_cinema_local_dirs', d.dirs);
      if (d.collections) localStorage.setItem('obsidian_cinema_collections', d.collections);
      if (d.trash) localStorage.setItem('obsidian_cinema_trash', d.trash);
      if (d.tmdb) localStorage.setItem('obsidian_cinema_tmdb_key', d.tmdb);
      if (d.theme) localStorage.setItem('obsidian_cinema_theme', d.theme);
      if (d.gridSize) localStorage.setItem('obsidian_cinema_grid_size', d.gridSize);
      if (d.sortBy) localStorage.setItem('obsidian_cinema_sort_by', d.sortBy);
      if (d.favorites) localStorage.setItem('obsidian_cinema_favorites', d.favorites);
      if (d.activity) localStorage.setItem('obsidian_cinema_activity', d.activity);
      setImportStep('done');
    } catch (e) {
      toast.error(tr("Failed to restore backup"));
    }
  };
  useEffect(() => { loadBackups(); }, []);

  return (
    <>
              <div className={showTitle ? "p-3 rounded-lg border border-border bg-secondary/30 space-y-2" : "space-y-3"} data-testid="backup-restore-panel">
                <div>
                  {showTitle && <p className="font-medium text-foreground text-sm flex items-center gap-2">
                    <FolderArchive className="w-4 h-4" /> {tr("Backup & Restore")}
                  </p>}
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {tr('Export saves a file to Downloads — use Import to restore anytime.')}
                  </p>
                </div>

                {/* Export / Import — primary actions */}
                <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/20 space-y-2">
                  <p className="text-xs font-medium text-foreground">{tr("Recommended: Save to File")}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={exportBackup} data-testid="export-backup-btn">
                      <Download className="w-4 h-4 mr-2" /> {tr("Export to File")}
                    </Button>
                    <Button variant="outline" onClick={startImport} data-testid="import-backup-btn">
                      <Upload className="w-4 h-4 mr-2" /> {tr("Import from File")}
                    </Button>
                  </div>
                  {lastExportDate && (
                    <p className="text-xs text-muted-foreground" data-testid="last-export-info">
                      {tr('Last exported: {date} at {time}', { date: new Date(lastExportDate).toLocaleDateString(LOCALE), time: new Date(lastExportDate).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }) })}
                      <span className="block mt-0.5">{tr("File saved to your Downloads folder as")} <strong className="text-foreground font-mono text-[11px]">obsidian-cinema-backup-{new Date(lastExportDate).toISOString().slice(0, 10)}.json</strong></span>
                    </p>
                  )}
                </div>

                {/* Rolling backups */}
                <div className="space-y-2" data-testid="backups-section">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{tr("Automatic backups")}</p>
                      <p className="text-[11px] text-muted-foreground/70">{tr("A copy is saved once a day when the app starts. The last 5 are kept.")}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs h-7 shrink-0" disabled={!backupsAvailable()} onClick={async function() { var ok = await createBackup(); if (ok) toast.success(tr("Backup saved")); else toast.error(tr("Backup failed")); }} data-testid="manual-backup-btn">
                      <Save className="w-3.5 h-3.5 mr-1.5" /> {tr("Backup Now")}
                    </Button>
                  </div>
                  {backups.length > 0 ? (
                    <div className="space-y-1.5" data-testid="backup-list">
                      {backups.map(function(b) { return (
                        <div key={b.name} className="flex items-center justify-between gap-2 p-2 rounded-md bg-background border border-border/50 text-sm" data-testid={'backup-row-' + b.name}>
                          <div className="flex items-center gap-2 min-w-0 flex-wrap">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                            <span className="font-medium">{backupWhen(b.time)}</span>
                            <span className="text-xs text-muted-foreground">{trn(b.movieCount, "movie", "movies")} · {trn(b.collectionCount, "collection", "collections")}</span>
                            <Badge variant="outline" className="text-[10px] h-4 px-1.5">{b.kind === 'manual' ? tr("Manual") : b.kind === 'legacy' ? tr("Older backup") : tr("Daily")}</Badge>
                          </div>
                          <Button variant="ghost" size="sm" className="text-xs h-7 shrink-0" onClick={function() { setShowRestoreConfirm(b); }} data-testid={'restore-backup-' + b.name}>
                            {tr("Restore")}
                          </Button>
                        </div>
                      ); })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground py-2" data-testid="no-backups">{backupsAvailable() ? tr("No backup yet. One is made automatically each day, or click \"Backup Now\".") : tr("Backups are available in the desktop app.")}</p>
                  )}
                </div>
              </div>
      {/* Restore Backup Confirmation */}
      <AlertDialog open={showRestoreConfirm !== null} onOpenChange={function(open) { if (!open) setShowRestoreConfirm(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Restore from backup?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {showRestoreConfirm && tr("Your library will go back to this backup: {when} ({n}).", { when: backupWhen(showRestoreConfirm.time), n: trn(showRestoreConfirm.movieCount, "movie", "movies") })}
              <span className="block mt-2 font-medium text-foreground">
                {tr("Your current library is saved as a backup first, so you can undo this.")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={function() { restoreBackup(showRestoreConfirm.name); }} data-testid="confirm-restore-btn">
              {tr("Restore")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Import Backup Wizard */}
      {importStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="import-wizard">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { if (importStep !== 'done') { setImportStep(null); setImportData(null); } }} />
          <div className="relative bg-background border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">

            {/* Step 1: Select file */}
            {importStep === 'select' && (
              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold">{tr("Restore from Backup File")}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{tr("Follow these steps to restore your library from a previously exported backup.")}</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">1</div>
                    <div>
                      <p className="text-sm font-medium">{tr("Find your backup file")}</p>
                      <p className="text-xs text-muted-foreground">{tr("Look in your")} <strong className="text-foreground">{tr("Downloads folder")}</strong> {tr("for a file named like:")}<br /><span className="font-mono text-[11px]">{tr("obsidian-cinema-backup-2025-03-20.json")}</span></p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-secondary text-muted-foreground flex items-center justify-center text-xs font-bold shrink-0">2</div>
                    <div>
                      <p className="text-sm font-medium">{tr("Select the file")}</p>
                      <p className="text-xs text-muted-foreground">{tr("Click the button below to open a file picker, then choose your backup file.")}</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => { setImportStep(null); setImportData(null); }}>{tr("Cancel")}</Button>
                  <Button className="flex-1" onClick={handleFileSelect} data-testid="import-select-file-btn">
                    <Upload className="w-4 h-4 mr-2" /> {tr("Select Backup File")}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Preview & confirm */}
            {importStep === 'preview' && importData && (
              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold">{tr("Review Backup")}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{tr("Please confirm this is the correct backup before restoring.")}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50 border border-border space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{tr("File:")}</span>
                    <span className="font-mono text-xs">{importData.fileName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{tr("Backup date:")}</span>
                    <span>{importData.date}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{tr("Movies:")}</span>
                    <span className="font-medium">{importData.movieCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{tr("Collections:")}</span>
                    <span className="font-medium">{importData.collectionCount}</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <p className="text-sm text-orange-400 font-medium">{tr("This will replace your current library")}</p>
                  <p className="text-xs text-muted-foreground mt-1">{tr("All current movies, collections, and settings will be replaced with this backup. Consider using \"Export to File\" first to save your current state.")}</p>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => { setImportStep('select'); setImportData(null); }}>{tr("Back")}</Button>
                  <Button className="flex-1" onClick={confirmImport} data-testid="import-confirm-btn">
                    {tr("Restore This Backup")}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Done */}
            {importStep === 'done' && (
              <div className="p-6 space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{tr("Backup Restored!")}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{tr("Your library has been restored successfully. The app needs to reload to apply all changes.")}</p>
                </div>
                <Button className="w-full" onClick={() => window.location.reload()} data-testid="import-reload-btn">
                  {tr("Reload App")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
