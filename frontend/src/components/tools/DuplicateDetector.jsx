import { useState } from "react";
import { RefreshCw, Check, AlertTriangle, Trash2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { tr, trn } from "@/lib/i18n";
import { isAbsolutePath } from "@/components/DirectoryDropdowns";


export function DuplicateDetector() {
  const [duplicates, setDuplicates] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null); // { movieId, movieName }

  const scan = () => {
    setScanning(true);
    var saved = localStorage.getItem('obsidian_cinema_local_movies');
    var movies = saved ? JSON.parse(saved) : [];
    var dismissed = [];
    try { dismissed = JSON.parse(localStorage.getItem('obsidian_cinema_dismissed_dupes') || '[]'); } catch (e) {}
    var groups = [];

    // 1. Exact TMDB ID duplicates — only flag if titles are similar (not just shared ID from bad TMDB match)
    var tmdbMap = {};
    movies.forEach(function(m) {
      if (m.tmdb_id) {
        if (!tmdbMap[m.tmdb_id]) tmdbMap[m.tmdb_id] = [];
        tmdbMap[m.tmdb_id].push(m);
      }
    });
    Object.entries(tmdbMap).forEach(function([tmdbId, group]) {
      if (group.length > 1) {
        // Check if titles are actually similar — if not, it's a bad TMDB match, not a real duplicate
        var baseTitle = (group[0].title || group[0].file_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        var allSimilar = group.every(function(m) {
          var t = (m.title || m.file_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          return t === baseTitle || t.startsWith(baseTitle) && t.length <= baseTitle.length + 3 || baseTitle.startsWith(t) && baseTitle.length <= t.length + 3;
        });
        if (allSimilar) {
          var key = 'tmdb-' + tmdbId;
          if (!dismissed.includes(key)) {
            groups.push({ type: 'tmdb', key: key, label: group[0].title || group[0].file_name, tmdbId: tmdbId, movies: group });
          }
        }
      }
    });

    // 2. Exact file name duplicates — keep year in the name so different years are NOT flagged
    var nameMap = {};
    movies.forEach(function(m) {
      var name = (m.file_name || '').replace(/\.[^.]+$/, '').toLowerCase().trim();
      if (!name) return;
      if (!nameMap[name]) nameMap[name] = [];
      nameMap[name].push(m);
    });
    var tmdbGroupedIds = new Set();
    groups.forEach(function(g) { g.movies.forEach(function(m) { tmdbGroupedIds.add(m.id); }); });
    Object.entries(nameMap).forEach(function([name, group]) {
      if (group.length > 1) {
        var key = 'file-' + name;
        if (dismissed.includes(key)) return;
        var uncaught = group.filter(function(m) { return !tmdbGroupedIds.has(m.id); });
        if (uncaught.length > 1 || (uncaught.length >= 1 && group.length > uncaught.length)) {
          var allCovered = group.every(function(m) { return tmdbGroupedIds.has(m.id); });
          if (!allCovered) {
            groups.push({ type: 'filename', key: key, label: group[0].file_name, movies: group });
          }
        }
      }
    });

    setDuplicates(groups);
    setScanning(false);
  };

  const dismissGroup = (groupKey) => {
    var dismissed = [];
    try { dismissed = JSON.parse(localStorage.getItem('obsidian_cinema_dismissed_dupes') || '[]'); } catch (e) {}
    dismissed.push(groupKey);
    localStorage.setItem('obsidian_cinema_dismissed_dupes', JSON.stringify(dismissed));
    setDuplicates(function(prev) {
      if (!prev) return prev;
      return prev.filter(function(g) { return g.key !== groupKey; });
    });
  };

  const dismissAll = () => {
    if (!duplicates) return;
    var dismissed = [];
    try { dismissed = JSON.parse(localStorage.getItem('obsidian_cinema_dismissed_dupes') || '[]'); } catch (e) {}
    duplicates.forEach(function(g) { if (!dismissed.includes(g.key)) dismissed.push(g.key); });
    localStorage.setItem('obsidian_cinema_dismissed_dupes', JSON.stringify(dismissed));
    setDuplicates([]);
    toast.success(tr("All duplicate warnings dismissed"));
  };

  const resetDismissed = () => {
    localStorage.removeItem('obsidian_cinema_dismissed_dupes');
    toast.success(tr("Dismissed duplicates reset — they will appear on next scan"));
  };

  // Cards whose file path can't exist (no drive letter) or whose file is gone from a connected drive,
  // removed only when another card in the same group still points at a real file
  const [cleaning, setCleaning] = useState(false);
  const [brokenPlan, setBrokenPlan] = useState(null);
  const findBroken = async () => {
    setCleaning(true);
    try {
      var api = window.electronAPI;
      var cache = {};
      var exists = async function(p) {
        if (!isAbsolutePath(p)) return false;
        if (!api || !api.pathExists) return true;
        if (!(p in cache)) cache[p] = await api.pathExists(p);
        return cache[p];
      };
      var rootOnline = async function(p) {
        var root = (String(p).match(/^([A-Za-z]:[\\/]|\\\\[^\\]+\\[^\\]+)/) || [])[1];
        return root ? exists(root) : false;
      };
      var ids = [];
      for (var g of duplicates) {
        var good = [], bad = [];
        for (var m of g.movies) {
          var path = m.file_path || '';
          if (await exists(path)) good.push(m);
          else if (!isAbsolutePath(path) || await rootOnline(path)) bad.push(m);
        }
        if (good.length) bad.forEach(function(m) { ids.push(m.id); });
      }
      setBrokenPlan(ids);
      if (!ids.length) toast.info(tr("No broken entries found. Every duplicate points at a real file or an unplugged drive."));
    } finally { setCleaning(false); }
  };
  const removeBroken = () => {
    var ids = new Set(brokenPlan || []);
    var movies = JSON.parse(localStorage.getItem('obsidian_cinema_local_movies') || '[]');
    var now = Date.now();
    var gone = movies.filter(function(m) { return ids.has(m.id); }).map(function(m) { return { ...m, deleted_at: now }; });
    var trash = JSON.parse(localStorage.getItem('obsidian_cinema_trash') || '[]');
    localStorage.setItem('obsidian_cinema_trash', JSON.stringify(gone.concat(trash)));
    localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(movies.filter(function(m) { return !ids.has(m.id); })));
    window.dispatchEvent(new Event('oc-library-updated'));
    setDuplicates(function(prev) {
      return (prev || []).map(function(g) { return { ...g, movies: g.movies.filter(function(m) { return !ids.has(m.id); }) }; }).filter(function(g) { return g.movies.length > 1; });
    });
    setBrokenPlan(null);
    toast.success(tr("Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.", { n: gone.length }));
  };

  const removeMovie = (movieId) => {
    var saved = localStorage.getItem('obsidian_cinema_local_movies');
    var movies = saved ? JSON.parse(saved) : [];
    var updated = movies.filter(function(m) { return m.id !== movieId; });
    var gone = movies.filter(function(m) { return m.id === movieId; }).map(function(m) { return { ...m, deleted_at: Date.now() }; });
    localStorage.setItem('obsidian_cinema_trash', JSON.stringify(gone.concat(JSON.parse(localStorage.getItem('obsidian_cinema_trash') || '[]'))));
    localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(updated)); window.dispatchEvent(new Event('oc-library-updated'));
    setDuplicates(function(prev) {
      if (!prev) return prev;
      var newGroups = prev.map(function(g) {
        return { ...g, movies: g.movies.filter(function(m) { return m.id !== movieId; }) };
      }).filter(function(g) { return g.movies.length > 1; });
      return newGroups;
    });
    toast.success(tr("Movie entry removed from library"));
  };

  return (
    <div className="space-y-2" data-testid="duplicate-detector">
      <p className="text-xs text-muted-foreground">
        {tr("Scan for duplicate movies by matching exact TMDB IDs or identical file names (including year). Dismissed groups won't reappear on future scans.")}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={scan} disabled={scanning} data-testid="scan-duplicates-btn">
          {scanning ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Copy className="w-4 h-4 mr-2" />}
          {scanning ? tr("Scanning...") : tr("Scan for Duplicates")}
        </Button>
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={resetDismissed} data-testid="reset-dismissed-btn">
          {tr("Reset Dismissed")}
        </Button>
      </div>

      {duplicates !== null && duplicates.length === 0 && (
        <p className="text-xs text-emerald-400 font-medium py-2" data-testid="no-duplicates-msg">{tr("No duplicates found — your library is clean!")}</p>
      )}

      {duplicates !== null && duplicates.length > 0 && (
        <div className="space-y-3 mt-2" data-testid="duplicate-results">
          <div className="flex items-center justify-between">
            <p className="text-xs text-amber-400 font-medium">{trn(duplicates.length, "duplicate group found", "duplicate groups found")}</p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="text-xs h-7" onClick={findBroken} disabled={cleaning} data-testid="clean-broken-btn">
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />{cleaning ? tr("Checking files…") : tr("Remove broken entries")}
              </Button>
              <Button variant="ghost" size="sm" className="text-xs h-7" onClick={dismissAll} data-testid="dismiss-all-btn">
                {tr("Dismiss All")}
              </Button>
            </div>
          </div>
          {brokenPlan && brokenPlan.length > 0 && (
            <div className="p-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs space-y-2" data-testid="clean-broken-confirm">
              <p>{tr("{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.", { n: brokenPlan.length })}</p>
              <div className="flex gap-2">
                <Button size="sm" className="h-7 text-xs" onClick={removeBroken} data-testid="clean-broken-confirm-btn">{tr("Remove {n} entries", { n: brokenPlan.length })}</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={function() { setBrokenPlan(null); }} data-testid="clean-broken-cancel-btn">{tr("Cancel")}</Button>
              </div>
            </div>
          )}
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {duplicates.map(function(group, gi) {
              return (
                <div key={gi} className="p-2.5 rounded-lg bg-background border border-border/50 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant="secondary" className="text-[10px] flex-shrink-0">
                        {group.type === 'tmdb' ? tr("Same TMDB ID") : tr("Same Filename")}
                      </Badge>
                      <span className="text-sm font-medium truncate">{group.label}</span>
                    </div>
                    <Button
                      variant="ghost" size="sm" className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground flex-shrink-0"
                      onClick={function() { dismissGroup(group.key); }}
                      data-testid={'dismiss-dup-' + gi}
                    >
                      {tr("Dismiss")}
                    </Button>
                  </div>
                  {group.movies.map(function(m, mi) {
                    var path = m.file_path || m.file_name || 'Unknown';
                    if (path.length > 70) path = '...' + path.slice(-70);
                    return (
                      <div key={m.id} className="flex items-center gap-2 text-xs pl-2">
                        <span className="flex-1 text-muted-foreground truncate font-mono" title={m.file_path}>{path}</span>
                        {mi > 0 && (
                          <Button
                            variant="ghost" size="sm" className="h-6 px-2 text-[10px] text-destructive hover:text-destructive"
                            onClick={function() { setConfirmRemove({ movieId: m.id, movieName: m.title || m.file_name || 'this movie' }); }}
                            data-testid={'remove-dup-' + gi + '-' + mi}
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> {tr("Remove Entry")}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Remove Entry Confirmation Dialog */}
      <AlertDialog open={!!confirmRemove} onOpenChange={function(open) { if (!open) setConfirmRemove(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              {tr("Remove Movie from Library?")}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <span className="block">
                {tr('"{name}" will be removed from your library. You can bring it back from Recently Deleted for 30 days.', { name: confirmRemove?.movieName || '' })}
              </span>
              <span className="block text-foreground font-medium">
                {tr("Your actual file on disk will NOT be deleted or modified.")}
              </span>
              <span className="block">
                {tr("However, you will lose any metadata, poster, cast data, and ratings associated with this entry. If the movie is re-scanned later, it will need to be re-fetched from TMDB.")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={function() {
                if (confirmRemove) {
                  removeMovie(confirmRemove.movieId);
                  setConfirmRemove(null);
                }
              }}
              data-testid="confirm-remove-entry-btn"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {tr("Remove from Library")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
