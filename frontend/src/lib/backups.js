// Library backups on the desktop: a daily copy on startup plus "Backup Now", newest 5 kept (see electron.js backup:*)
import { readLibrary } from "@/lib/libraryStore";
import { runWhenIdle } from "@/lib/autoUpdateLibrary";

const KEYS = {
  movies: "obsidian_cinema_local_movies", dirs: "obsidian_cinema_local_dirs", collections: "obsidian_cinema_collections",
  trash: "obsidian_cinema_trash", tmdb: "obsidian_cinema_tmdb_key", theme: "obsidian_cinema_theme", gridSize: "obsidian_cinema_grid_size",
  sortBy: "obsidian_cinema_sort_by", favorites: "obsidian_cinema_favorites", activity: "obsidian_cinema_activity",
};
const DAILY_KEY = "obsidian_cinema_last_daily_backup";
const api = () => (typeof window !== "undefined" ? window.electronAPI : null);

export const backupsAvailable = () => typeof api()?.backupSave === "function";

export async function saveBackup(kind) {
  if (!backupsAvailable()) return false;
  const data = {};
  Object.entries(KEYS).forEach(([k, key]) => { data[k] = localStorage.getItem(key) || ""; });
  const movieCount = readLibrary().length;
  let collectionCount = 0;
  try { collectionCount = JSON.parse(data.collections || "[]").length; } catch (e) {}
  const snapshot = { date: new Date().toISOString(), movieCount, collectionCount, data };
  const res = await api().backupSave({ data: JSON.stringify(snapshot), movieCount, collectionCount, kind });
  if (res?.ok) window.dispatchEvent(new Event("oc-backups-updated"));
  return !!res?.ok;
}

export async function listBackups() {
  if (!backupsAvailable()) return [];
  try { return (await api().backupList()) || []; } catch (e) { return []; }
}

export async function restoreBackup(name) {
  const res = await api().backupLoad(name);
  if (!res?.ok) return false;
  const d = JSON.parse(res.data).data || {};
  // Keep a copy of the current state first, so a restore can always be undone
  if (readLibrary().length) await saveBackup("manual");
  Object.entries(KEYS).forEach(([k, key]) => {
    if (!d[k]) return;
    if (k === "movies" && window.__ocSaveLibrarySync) window.__ocSaveLibrarySync(d[k]);
    else localStorage.setItem(key, d[k]);
  });
  return true;
}

// Once a day, a little after start-up and only while the user is idle; an empty library is never backed up
export function scheduleDailyBackup() {
  if (!backupsAvailable()) return () => {};
  const today = new Date().toDateString();
  if (localStorage.getItem(DAILY_KEY) === today) return () => {};
  let stopIdle = null;
  const t = setTimeout(() => {
    stopIdle = runWhenIdle(async () => {
      if (!readLibrary().length) return;
      if (await saveBackup("auto")) localStorage.setItem(DAILY_KEY, today);
    });
  }, 20000);
  return () => { clearTimeout(t); if (stopIdle) stopIdle(); };
}

const dayDiff = (t) => Math.round((new Date(new Date().toDateString()) - new Date(new Date(t).toDateString())) / 86400000);
export function backupWhen(time, tr) {
  const d = new Date(time);
  const clock = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const diff = dayDiff(time);
  return (diff === 0 ? tr("Today") : diff === 1 ? tr("Yesterday") : d.toLocaleDateString()) + ", " + clock;
}
