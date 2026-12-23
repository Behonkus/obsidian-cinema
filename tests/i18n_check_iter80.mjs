// Checks v1.8.0 iter80 strings exist in de/uk dictionaries (static text scan)
import fs from 'fs';
const keys = [
  "Find cards with missing files", "Checks every card in your library and lists the ones whose file can't be found. Cards on drives that are unplugged are not counted as missing.",
  "In the browser only paths without a drive letter can be checked; the full check runs in the desktop app.", "Check all files", "Checked {a} of {b}…",
  "Every card points at a file that exists.", "{n} cards are on drives that aren't connected right now.", "card with a missing file", "cards with missing files",
  "Remove all {n}", "Moved these files? Use Re-link Moved Files instead, so the cards keep their posters, ratings and favourites.",
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.", "Remove {n} entries",
  "Broken path", "File missing", "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.", "Showing the first 300.",
  "Use the full path, starting with the drive letter, e.g. {ex}", "For example:", "Found {a} of {b} sample files at the new location.",
  "Only {a} of {b} sample files are at the new location. Check the path before updating.", "Choose the folder's new location", "Browse…", "Update path (folder moved or renamed)",
  "Use this when movie files were moved or renamed outside Obsidian Cinema, and their cards now show as missing or won't play. For example, after copying movies to a new drive or sorting them into new folders.",
  "Click Scan & Re-link Directory and pick the folder where the files are now.",
  "Each file is matched to its old card by file name, or by title and year. The card is pointed at the new location and keeps its poster, rating, favourite and cast.",
  "Files that have no card yet are added as new cards. Repeat for each folder you moved.",
  "Moved a whole library folder in one piece (for example {a} to {b})? It's quicker to open Manage Folders in the Library, click the pencil next to that folder (Update path) and browse to its new location.",
  "Noir", "Pulp", "Bold blocks", "Film strip", "Marquee", "MY COLLECTION", "A THRILLING TALE", "NOW SHOWING", "My collection",
];
for (const lang of ['de', 'uk', 'fr', 'es']) {
  const src = fs.readFileSync(`/app/frontend/src/lib/i18n/${lang}.js`, 'utf8');
  const missing = keys.filter(k => !src.includes(JSON.stringify(k).slice(1, -1)) && !src.includes(k.replace(/'/g, "\\'")));
  console.log(lang, 'missing:', missing.length, missing);
}
