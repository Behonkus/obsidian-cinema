import { useState, useEffect, useRef } from "react";
import { ImportTypePicker } from "@/components/ImportTypePicker";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FolderOpen, 
  RefreshCw, 
  Film,
  HardDrive,
  ChevronRight,
  Folder,
  Search,
  Loader2,
  ArrowRight,
  FolderSearch,
  FolderPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { HelpLink } from "@/components/HelpLink";
import { tr } from "@/lib/i18n";

var SKIP_NAMING_TIP_KEY = 'obsidian_cinema_skip_naming_tip';

var isElectron = function() {
  return typeof window !== 'undefined' && window.electronAPI && window.electronAPI.isElectron && window.electronAPI.isElectron();
};

var SCAN_MESSAGES = [
  'Scanning directories for video files...',
  'Crawling through subfolders...',
  'This can take a while for large collections.',
  'Still working — scanning thousands of files...',
  'Processing video files found so far...',
  'Indexing file names and extracting metadata...',
  'Hang tight — almost there for this folder...',
  'Large directories may take several minutes.',
  'Still scanning — no need to worry, nothing is frozen.',
  'The more movies you have, the longer this takes!',
];

function ScanningOverlay({ path, elapsed }) {
  var msgIndex = Math.floor(elapsed / 4) % SCAN_MESSAGES.length;
  var mins = Math.floor(elapsed / 60);
  var secs = elapsed % 60;
  var timeStr = mins > 0 ? mins + 'm ' + secs + 's' : secs + 's';

  return (
    <div className="absolute inset-0 z-10 bg-background/95 backdrop-blur-sm flex items-center justify-center rounded-lg">
      <div className="text-center space-y-4 px-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="w-10 h-10 text-primary mx-auto" />
        </motion.div>
        <div>
          <p className="font-medium text-foreground">{tr("Scanning in progress")}</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={msgIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="text-sm text-muted-foreground mt-1"
            >
              {SCAN_MESSAGES[msgIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <span>{tr("Elapsed:")} {timeStr}</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground" />
          <span className="font-mono truncate max-w-[200px]">{path}</span>
        </div>
        <div className="flex gap-1 justify-center">
          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-primary" />
          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} className="w-2 h-2 rounded-full bg-primary" />
          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }} className="w-2 h-2 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

export default function LocalDirectoryBrowser({ onMoviesFound, label, testId, openSignal }) {
  var [importType, setImportType] = useState(null);
  var [drives, setDrives] = useState([]);
  var [currentPath, setCurrentPath] = useState('');
  var [typedPath, setTypedPath] = useState('');
  var [listError, setListError] = useState('');
  var [queue, setQueue] = useState([]);
  var [items, setItems] = useState([]);
  var [loading, setLoading] = useState(false);
  var [isOpen, setIsOpen] = useState(false);
  var [scanning, setScanning] = useState(false);
  var [scanElapsed, setScanElapsed] = useState(0);
  var timerRef = useRef(null);
  var [showNamingTip, setShowNamingTip] = useState(false);
  var [namingTipDontShow, setNamingTipDontShow] = useState(false);

  var handleBrowseClick = function() {
    if (localStorage.getItem(SKIP_NAMING_TIP_KEY) === 'true') {
      setIsOpen(true);
    } else {
      setShowNamingTip(true);
    }
  };

  // Opened from elsewhere (Tools › Add folder) instead of its own button
  useEffect(function() {
    if (openSignal) handleBrowseClick();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  var confirmNamingTip = function() {
    if (namingTipDontShow) {
      localStorage.setItem(SKIP_NAMING_TIP_KEY, 'true');
    }
    setShowNamingTip(false);
    setNamingTipDontShow(false);
    setIsOpen(true);
  };

  useEffect(function() {
    if (isElectron() && isOpen) {
      loadDrives();
    }
  }, [isOpen]);

  // Scan elapsed timer
  useEffect(function() {
    if (scanning) {
      setScanElapsed(0);
      timerRef.current = setInterval(function() {
        setScanElapsed(function(prev) { return prev + 1; });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return function() {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [scanning]);

  var loadDrives = async function() {
    try {
      var driveList = await window.electronAPI.getDrives();
      setDrives(driveList);
    } catch (err) {
      console.error('Failed to get drives:', err);
      toast.error(tr("Failed to get drives"));
    }
  };

  var navigateTo = async function(navPath) {
    var target = (navPath || '').trim().replace(/^"|"$/g, '');
    if (!target) { setCurrentPath(''); setTypedPath(''); setItems([]); setListError(''); return; }
    if (/^[a-zA-Z]:$/.test(target)) target += '\\';
    setLoading(true);
    setCurrentPath(target);
    setTypedPath(target);
    try {
      var contents = await window.electronAPI.listDirectory(target);
      setItems(contents);
      setListError('');
    } catch (err) {
      console.error('Failed to list directory:', err);
      var msg = String((err && err.message) || '').split('Error: ').pop() || 'Cannot open this folder';
      setItems([]);
      setListError(msg);
    } finally {
      setLoading(false);
    }
  };

  var chooseWithWindows = async function() {
    try {
      var res = await window.electronAPI.openFolderDialog({ properties: ['openDirectory', 'multiSelections'], title: tr("Choose one or more folders with your movie files") });
      if (!res || res.canceled || !res.filePaths || !res.filePaths.length) return;
      var picks = res.filePaths;
      // Several picked: queue all but the last, open the last one
      if (picks.length > 1) setQueue(function(q) { return q.concat(picks.slice(0, -1).filter(function(d) { return q.indexOf(d) < 0; })); });
      navigateTo(picks[picks.length - 1]);
    } catch (err) {
      toast.error(tr("Could not open the Windows folder picker"));
    }
  };

  var currentOk = !!currentPath && !listError;
  var targets = queue.concat(currentOk && queue.indexOf(currentPath) < 0 ? [currentPath] : []);

  var queueCurrent = function() {
    if (!currentOk) return;
    setQueue(function(q) { return q.indexOf(currentPath) < 0 ? q.concat([currentPath]) : q; });
    navigateTo('');
  };

  var scanCurrentFolder = async function() {
    if (!targets.length) {
      toast.error(tr("Please select a folder first"));
      return;
    }

    setScanning(true);
    try {
      var movies = [];
      for (var i = 0; i < targets.length; i++) {
        var found = await window.electronAPI.scanForVideos(targets[i], true);
        movies = movies.concat(found || []);
      }

      if (movies.length > 0) {
        toast.success(tr('Found {n} video files in {s}s!', { n: movies.length, s: scanElapsed }));
      } else {
        toast.info(targets.length > 1 ? tr("No video files found in these folders.") : tr("No video files found in this folder."));
      }

      if (onMoviesFound && movies.length > 0) {
        onMoviesFound(movies, targets, importType);
      }

      setIsOpen(false);
      setImportType(null);
      setQueue([]);
    } catch (err) {
      console.error('Scan failed:', err);
      toast.error(tr("Failed to scan folder"));
    } finally {
      setScanning(false);
    }
  };

  var goUp = function() {
    if (!currentPath) return;
    var unc = /^[\\/]{2}/.test(currentPath);
    var parts = currentPath.split(/[/\\]/).filter(Boolean);
    // Network paths stop at \\server\share; drives stop at the drive list
    if (parts.length > (unc ? 2 : 1)) {
      parts.pop();
      navigateTo((unc ? '\\\\' : '') + parts.join('\\') + '\\');
    } else {
      navigateTo('');
    }
  };

  if (!isElectron()) {
    return null;
  }

  var driveButtons = drives.map(function(drive) {
    return (
      <button
        key={drive.path}
        onClick={function() { navigateTo(drive.path); }}
        className="w-full flex items-center gap-2 p-2 hover:bg-secondary rounded-lg text-left transition-colors"
        data-testid={'drive-' + drive.name.replace(':', '')}
      >
        <HardDrive className="w-5 h-5 text-blue-400" />
        <span className="font-medium">{drive.name}</span>
      </button>
    );
  });

  var itemButtons = items.map(function(item) {
    return (
      <button
        key={item.path}
        onClick={function() { if (item.isDirectory) navigateTo(item.path); }}
        className={'w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors min-w-0 ' + (item.isDirectory ? 'hover:bg-secondary cursor-pointer' : 'opacity-50 cursor-default')}
        disabled={!item.isDirectory}
      >
        {item.isDirectory ? (
          <Folder className="w-5 h-5 text-amber-400 shrink-0" />
        ) : (
          <Film className="w-5 h-5 text-muted-foreground shrink-0" />
        )}
        <span className="truncate min-w-0">{item.name}</span>
        {item.isDirectory && (
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground shrink-0" />
        )}
      </button>
    );
  });

  return (
    <>
      {openSignal === undefined && <Button onClick={handleBrowseClick} className="oc-cta gap-2 h-9 rounded-full px-4 text-xs" data-testid={testId || "browse-local-drives-btn"} title={tr("Browse local and network drives for a folder of your movie files")}>
        <FolderOpen className="w-4 h-4" />
        {label || 'Add Folder'}
      </Button>}

      {/* Naming Convention Tip */}
      <AlertDialog open={showNamingTip} onOpenChange={function(open) { if (!open) { setShowNamingTip(false); setNamingTipDontShow(false); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Naming Tip for Best Results")}</AlertDialogTitle>
            <AlertDialogDescription>
              For the best title import and poster fetch results, name your movie files as:
              <code className="block mt-2 mb-1 px-3 py-2 bg-secondary rounded text-sm font-mono text-foreground">
                {tr("Movie Title (Year).ext")}
              </code>
              For example: <code className="px-1.5 py-0.5 bg-secondary rounded text-xs font-mono text-foreground">The Dark Knight (2008).mkv</code>
              <span className="block mt-2 text-muted-foreground">
                {tr("Including the year in parentheses helps TMDB match the correct movie, especially for remakes or common titles.")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <label className="flex items-center gap-2 cursor-pointer select-none px-6 pb-2">
            <input
              type="checkbox"
              checked={namingTipDontShow}
              onChange={function(e) { setNamingTipDontShow(e.target.checked); }}
              className="w-4 h-4 rounded border-border accent-primary"
              data-testid="skip-naming-tip-checkbox"
            />
            <span className="text-xs text-muted-foreground">{tr("Don't show this again")}</span>
          </label>
          <AlertDialogFooter>
            <AlertDialogAction onClick={confirmNamingTip} data-testid="confirm-naming-tip-btn">
              {tr("Got it, continue")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isOpen} onOpenChange={function(open) { if (!scanning) { setIsOpen(open); if (!open) { setImportType(null); setQueue([]); } } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HardDrive className="w-5 h-5" />
              {tr("Add Folders")}
              <HelpLink chapter="adding" label={tr("Adding your collection")} />
            </DialogTitle>
            <DialogDescription>
              {tr("Choose what the folders contain, pick one or more folders, then scan")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 relative flex-1 min-h-0 overflow-y-auto pr-1">
            {scanning && <ScanningOverlay path={targets.length > 1 ? targets.length + " folders" : (targets[0] || currentPath)} elapsed={scanElapsed} />}

            <div className={'rounded-lg p-3 border transition-colors ' + (importType ? 'border-border bg-secondary/30' : 'border-amber-500/50 bg-amber-500/5')} data-testid="scan-type-step">
              <p className="text-xs font-medium mb-2 flex items-center gap-1">{importType ? tr("Step 1 · Folder type") : tr("Step 1 · Choose what this folder contains")} <HelpLink chapter="types" label={tr("Folder types")} /></p>
              <ImportTypePicker value={importType} onChange={setImportType} testPrefix="scan-type" />
            </div>

            <p className="text-xs font-medium">{tr("Step 2 · Pick the folder")}</p>
            <form className="flex items-center gap-2 min-w-0" onSubmit={function(e) { e.preventDefault(); navigateTo(typedPath); }}>
              <Input
                value={typedPath}
                onChange={function(e) { setTypedPath(e.target.value); }}
                placeholder={"Type a path, e.g. E:\\TV Shows or \\\\NAS\\Media, then press Enter"}
                className="flex-1 font-mono text-sm min-w-0"
                disabled={scanning}
                data-testid="browse-path-input"
              />
              <Button type="submit" variant="outline" size="sm" disabled={!typedPath.trim() || scanning} data-testid="browse-path-go">
                Go <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={goUp} disabled={!currentPath || scanning} data-testid="browse-up-btn">
                {tr("Up")}
              </Button>
            </form>
            <Button type="button" variant="secondary" size="sm" className="w-full gap-2" onClick={chooseWithWindows} disabled={scanning} data-testid="choose-with-windows-btn">
              <FolderSearch className="w-4 h-4" /> {tr("Choose with Windows…")}
            </Button>

            <ScrollArea className="h-[220px] border rounded-lg p-2">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : !currentPath ? (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground mb-2">{tr("Select a drive:")}</p>
                  {driveButtons}
                </div>
              ) : (
                <div className="space-y-1">
                  {listError ? (
                    <div className="text-center py-8 space-y-1" data-testid="browse-error">
                      <p className="text-sm text-destructive">{listError}: <span className="font-mono">{currentPath}</span></p>
                      <p className="text-xs text-muted-foreground">{tr("Check the path, or use Choose with Windows… Network drives may not show when the app runs as administrator.")}</p>
                    </div>
                  ) : items.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8" data-testid="browse-empty">
                      {tr("This folder is empty")}
                    </p>
                  ) : itemButtons}
                </div>
              )}
            </ScrollArea>

            {!scanning && targets.length > 0 && (
              <div className="p-2 bg-secondary/50 rounded-lg overflow-hidden space-y-1" data-testid="browse-selected">
                <p className="text-xs text-muted-foreground">{targets.length === 1 ? 'Folder to scan:' : targets.length + ' folders to scan:'}</p>
                {targets.map(function(d) {
                  var queued = queue.indexOf(d) >= 0;
                  return (
                    <div key={d} className="flex items-center gap-2 min-w-0" data-testid="browse-target">
                      <p className="font-mono text-xs truncate flex-1" title={d}>{d}</p>
                      {queued && (
                        <button type="button" onClick={function() { setQueue(function(q) { return q.filter(function(x) { return x !== d; }); }); }} className="text-[10px] text-muted-foreground hover:text-destructive shrink-0" data-testid="browse-target-remove">{tr("Remove")}</button>
                      )}
                    </div>
                  );
                })}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[10px] text-muted-foreground/70">{tr("All subfolders (seasons, extras…) are included.")}</p>
                  {currentOk && (
                    <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-[11px] gap-1" onClick={queueCurrent} data-testid="browse-add-another">
                      <FolderPlus className="w-3 h-3" /> {tr("Add another folder")}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 shrink-0">
            <Button variant="outline" onClick={function() { setIsOpen(false); setImportType(null); setQueue([]); }} disabled={scanning} className="w-full sm:w-auto">
              {tr("Cancel")}
            </Button>
            <Button 
              onClick={scanCurrentFolder}
              disabled={!targets.length || !importType || scanning}
              data-testid="scan-folder-btn"
              className="gap-2 w-full sm:w-auto"
            >
              {scanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {tr("Scanning...")}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  {!importType ? 'Choose a type first' : (targets.length > 1 ? 'Scan ' + targets.length + ' folders' : importType !== 'movies' ? tr("Scan for Shows") : tr("Scan for Movies"))}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
