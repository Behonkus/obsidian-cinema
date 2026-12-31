import { Sparkles, RectangleVertical, Image, Tags, Projector, CheckCheck, Gauge, BookOpen, Library, Search, BarChart3, Languages, Film, WifiOff, Wrench, FolderArchive, Palette } from "lucide-react";

// Bundled with the app so the tour works offline; keyed by version
export const TOUR_SLIDES = {
  "1.8.0": [
    { icon: Sparkles, tint: "from-primary/40", title: "Welcome to 1.8.0", text: "Obsidian Cinema now speaks your language. Here's a quick look at what's new.", points: ["12 languages", "Movie details in your language", "Safer library tools"] },
    { icon: Languages, tint: "from-sky-500/40", title: "Now in 12 languages", text: "Click the flag at the top of the sidebar to switch the whole app. Your choice is remembered.", points: ["English", "Deutsch", "Español", "Français", "Українська", "Português", "Italiano", "Polski", "Nederlands", "Русский", "简体中文", "日本語"] },
    { icon: Film, tint: "from-amber-500/40", title: "Movie details in your language", text: "Titles, synopses and posters come from TMDB in the language you pick, and genres, numbers and dates follow it too.", points: ["Updates quietly in the background", "Your own titles and posters are kept", "PDF catalogues print in your language"] },
    { icon: Wrench, tint: "from-orange-500/40", title: "Library care, all in Tools", text: "Moved or reorganised your drives? The Tools menu now has a page for each maintenance job.", points: ["Find cards with missing files", "Re-link several drives in one go", "See which drives are unplugged"] },
    { icon: FolderArchive, tint: "from-teal-500/40", title: "Backups you can count on", text: "A backup is made automatically each day you open the app, and the last 5 are kept.", points: ["Restore any of them in one click", "Your library is saved first, just in case", "Tools → Backup & Restore"] },
    { icon: Palette, tint: "from-fuchsia-500/40", title: "Five new poster looks", text: "No poster online? Auto-make one in Noir, Pulp, Bold blocks, Film strip or Marquee.", points: ["Nine looks in total", "Long titles shrink to fit"] },
    { icon: WifiOff, tint: "from-emerald-500/40", title: "Pro stays unlocked offline", text: "Once activated, Pro keeps working with no internet connection, for as long as you like.", points: ["No periodic check-ins", "Only a cancelled key turns Pro off"] },
    { icon: BookOpen, tint: "from-primary/40", title: "That's the tour", text: "Every feature is explained in the updated User Guide. You can replay this tour any time from Settings → About.", points: ["User Guide in Settings → About"], last: true },
  ],
  "1.7.9": [
    { icon: Sparkles, tint: "from-primary/40", title: "Welcome to 1.7.9", text: "Our biggest update yet. Here's a quick look at what's new. It takes about a minute.", points: ["Franchise Vault", "Smart Search", "Livelier cards, stats and Lobby"] },
    { icon: Library, tint: "from-amber-500/40", title: "Meet the Franchise Vault", text: "Every movie series you own in one place, from Tools, the Franchises filter or the series name on any card.", points: ["Progress rings and gold Complete badges", "See which parts you're missing", "Watch in order or start a Franchise night"] },
    { icon: Search, tint: "from-sky-500/40", title: "Search by what happens", text: "Switch on Smart in the search bar and describe it: \"shark\", \"fast car movies\", \"prison romance\".", points: ["Reads synopses and TMDB story tags", "Understands related words", "Best matches first, works offline"] },
    { icon: RectangleVertical, tint: "from-indigo-500/40", title: "Movie cards, reimagined", text: "Cards open with a flip, zoom-pop or slide-up, glow in the poster's colours and fit more on screen.", points: ["Compact or Comfortable size", "Cast shows 10, then \"+N more\"", "Posters tilt and press in as you click"] },
    { icon: Image, tint: "from-fuchsia-500/40", title: "Make any poster", text: "No poster online? Auto-make one in Classic, Neon, Minimal or Retro, or grab a still from the video itself.", points: ["Pick from a strip of 6 stills", "Add a tagline like \"Summer 2004\"", "Poster tools fold away when not needed"] },
    { icon: Tags, tint: "from-orange-500/40", title: "Genres your way", text: "Tools → Manage genres lets you create, rename, merge or remove genres, and add one to many titles at once.", points: ["Give each genre a colour", "Colour dots under every poster", "Lock a title's genres from TMDB refreshes"] },
    { icon: Projector, tint: "from-rose-500/40", title: "A livelier Lobby", text: "Lobby Mode now dissolves, wipes, irises and slow-zooms between posters, with smooth background changes.", points: ["Choose which effects to use", "\"Coming Soon\" cards for this week's additions", "A small on-screen clock"] },
    { icon: BarChart3, tint: "from-emerald-500/40", title: "Stats that come alive", text: "Numbers count up and colourful charts draw in as you scroll, plus a new Franchises card.", points: ["Marathon Mode is now Binge Clock", "Colourful decade and rating charts", "Your longest series and biggest binge"] },
    { icon: CheckCheck, tint: "from-teal-500/40", title: "Clear No Match titles fast", text: "Filled in a title yourself? Mark as custom entry takes it off the No Match list in one click.", points: ["\"Yes, correct\" then Next uncertain →", "Auto-made posters in Match Helper", "Undo if you change your mind"] },
    { icon: Gauge, tint: "from-cyan-500/40", title: "Calmer, tidier library", text: "Copying files in? Only the folder that changed is checked, and the start-up check waits until you pause.", points: ["Optional Quiet start", "Manage Folders stays open; bulk remove", "Messages stack neatly and clear quickly"] },
    { icon: BookOpen, tint: "from-primary/40", title: "That's the tour", text: "Every feature is explained in the updated User Guide. You can replay this tour any time from Settings → About.", points: [], last: true },
  ],
};

export const OPEN_TOUR_EVENT = "obsidian-open-tour";

// Newest tour at or below this version, so point releases (1.7.10) still offer the 1.7.9 tour
const num = (v) => String(v).split(".").map(Number);
const cmp = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
export const latestTourVersion = (current) => Object.keys(TOUR_SLIDES).filter((v) => cmp(v, current) <= 0).sort(cmp).pop() || null;
