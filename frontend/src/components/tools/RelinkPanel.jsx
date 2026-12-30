import { useState } from "react";
import { RefreshCw, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { tr } from "@/lib/i18n";
const isElectron = () => typeof window !== 'undefined' && window.electronAPI?.isElectron?.();

// Re-link Moved Files: points existing cards at files that moved, keeping their metadata
export function RelinkPanel() {
  const [relinking, setRelinking] = useState(false);
  const [relinkResult, setRelinkResult] = useState(null);
  return (
              <div className="space-y-3" data-testid="relink-panel">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {tr("Use this when movie files were moved or renamed outside Obsidian Cinema, and their cards now show as missing or won't play. For example, after copying movies to a new drive or sorting them into new folders.")}
                  </p>
                  <ol className="text-xs text-muted-foreground mt-2 space-y-1 list-decimal pl-4" data-testid="relink-steps">
                    <li>{tr("Click {btn} and pick the folder where the files are now.", { btn: "\u201c" + tr("Scan & Re-link Directory") + "\u201d" })}</li>
                    <li>{tr("Each file is matched to its old card by file name, or by title and year. The card is pointed at the new location and keeps its poster, rating, favourite and cast.")}</li>
                    <li>{tr("Files that have no card yet are added as new cards. Repeat for each folder you moved.")}</li>
                  </ol>
                  <p className="text-xs text-amber-300/90 mt-2 p-2 rounded-md bg-amber-500/10 border border-amber-500/20" data-testid="relink-tip">
                    {tr("Moved a whole library folder in one piece (for example {a} to {b})? It's quicker to open {mf} in the Library, click the pencil next to that folder and browse to its new location.", { a: "K:\\V", b: "L:\\V", mf: "\u201c" + tr("Manage Folders") + "\u201d" })}
                  </p>
                </div>
                {relinkResult && (
                  <div className="p-2 rounded bg-secondary border border-border text-xs space-y-1" data-testid="relink-result">
                    <p className="font-medium text-foreground">{relinkResult.summary}</p>
                    {relinkResult.relinked > 0 && <p className="text-green-400">{tr("Re-linked:")} {relinkResult.relinked} {tr("(posters and details kept)")}</p>}
                    {relinkResult.newFiles > 0 && <p className="text-blue-400">{tr("New files found:")} {relinkResult.newFiles} {tr("(added to library)")}</p>}
                    {relinkResult.unchanged > 0 && <p className="text-muted-foreground">{tr("Already correct:")} {relinkResult.unchanged}</p>}
                    {relinkResult.orphaned > 0 && <p className="text-amber-400">{tr("Orphaned cards (old path not found):")} {relinkResult.orphaned}</p>}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={relinking}
                    onClick={async function() {
                      if (!isElectron() || !window.electronAPI?.openFolderDialog) return;
                      setRelinking(true);
                      setRelinkResult(null);
                      try {
                        var dirResult = await window.electronAPI.openFolderDialog();
                        if (dirResult.canceled || !dirResult.filePaths?.length) { setRelinking(false); return; }
                        var dirPath = dirResult.filePaths[0];
                        
                        // Scan the directory for video files
                        var scanned = await window.electronAPI.scanForVideos(dirPath, true);
                        if (!scanned || scanned.length === 0) {
                          toast.info(tr("No video files found in that directory."));
                          setRelinking(false);
                          return;
                        }
                        
                        // Load existing library
                        var saved = localStorage.getItem('obsidian_cinema_local_movies');
                        var existing = saved ? JSON.parse(saved) : [];
                        
                        // Build lookup maps from existing library
                        var byTmdbId = {};
                        var byTitleYear = {};
                        var byFileName = {};
                        var byFilePath = {};
                        var byPartFileName = {};
                        existing.forEach(function(m) {
                          if (m.file_path) byFilePath[m.file_path] = m;
                          if (Array.isArray(m.parts) && m.parts.length > 1) {
                            m.parts.forEach(function(p) {
                              if (p.file_path) byFilePath[p.file_path] = m;
                              if (p.file_name) byPartFileName[p.file_name.toLowerCase()] = { movie: m, part: p };
                            });
                            return;
                          }
                          if (m.tmdb_id) {
                            if (!byTmdbId[m.tmdb_id]) byTmdbId[m.tmdb_id] = m;
                          }
                          var key = ((m.title || '') + '|' + (m.year || '')).toLowerCase();
                          if (key !== '|') { if (!byTitleYear[key]) byTitleYear[key] = m; }
                          if (m.file_name) {
                            var fn = m.file_name.toLowerCase();
                            if (!byFileName[fn]) byFileName[fn] = m;
                          }
                        });
                        
                        var relinked = 0;
                        var newFiles = 0;
                        var unchanged = 0;
                        var updatedIds = new Set();
                        var scannedPaths = new Set();
                        
                        scanned.forEach(function(item) {
                          scannedPaths.add(item.file_path);
                          
                          // Already in library with correct path
                          if (byFilePath[item.file_path]) {
                            unchanged++;
                            return;
                          }
                          
                          // Try matching: 0) part of a multi-part card, 1) filename exact, 2) title+year
                          var match = null;
                          var fn = (item.file_name || '').toLowerCase();
                          var partHit = fn && byPartFileName[fn];
                          if (partHit) {
                            partHit.part.file_path = item.file_path;
                            partHit.part.file_name = item.file_name;
                            partHit.movie.file_path = partHit.movie.parts[0].file_path;
                            partHit.movie.file_name = partHit.movie.parts[0].file_name;
                            updatedIds.add(partHit.movie.id);
                            relinked++;
                            return;
                          }
                          if (fn && byFileName[fn] && !updatedIds.has(byFileName[fn].id)) {
                            match = byFileName[fn];
                          }
                          if (!match && item.title) {
                            var key = (item.title + '|' + (item.year || '')).toLowerCase();
                            if (byTitleYear[key] && !updatedIds.has(byTitleYear[key].id)) {
                              match = byTitleYear[key];
                            }
                          }
                          
                          if (match) {
                            // Re-link: update the file path on the existing card
                            match.file_path = item.file_path;
                            match.file_name = item.file_name;
                            updatedIds.add(match.id);
                            relinked++;
                          } else {
                            // Truly new file — add as new entry
                            existing.push({
                              id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
                              file_path: item.file_path,
                              file_name: item.file_name,
                              title: item.title || item.file_name,
                              year: item.year,
                              added_at: Date.now()
                            });
                            newFiles++;
                          }
                        });
                        
                        // Count orphaned (existing cards whose paths no longer exist in scanned dir)
                        var orphaned = 0;
                        existing.forEach(function(m) {
                          if (m.file_path && m.file_path.startsWith(dirPath) && !scannedPaths.has(m.file_path) && !updatedIds.has(m.id)) {
                            orphaned++;
                          }
                        });
                        
                        localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(existing)); window.dispatchEvent(new Event('oc-library-updated'));
                        
                        setRelinkResult({
                          summary: tr('Scanned {n} files in {folder}', { n: scanned.length.toLocaleString(), folder: dirPath.split(/[\\/]/).pop() || dirPath }),
                          relinked: relinked,
                          newFiles: newFiles,
                          unchanged: unchanged,
                          orphaned: orphaned
                        });
                        
                        if (relinked > 0) {
                          toast.success(tr('{n} titles re-linked, posters and details kept', { n: relinked.toLocaleString() }));
                        } else if (newFiles > 0) {
                          toast.success(tr('{n} new titles added', { n: newFiles.toLocaleString() }));
                        } else {
                          toast.info(tr("All files already matched to existing library entries."));
                        }
                      } catch (err) {
                        console.error('Re-link error:', err);
                        toast.error(tr("Failed to scan directory: ") + (err.message || tr('Unknown error')));
                      }
                      setRelinking(false);
                    }}
                    data-testid="relink-scan-btn"
                  >
                    {relinking ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Link2 className="w-4 h-4 mr-2" />
                    )}
                    {relinking ? tr("Scanning...") : tr("Scan & Re-link Directory")}
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {tr("Matches by filename or title+year. No files on disk are modified. You can run this for each directory you've moved.")}
                </p>
              </div>
  );
}
