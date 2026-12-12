import { Sparkles, RectangleVertical, Image, Tags, Projector, CheckCheck, Gauge, FolderCog, BookOpen } from "lucide-react";

// Bundled with the app so the tour works offline; keyed by version
export const TOUR_SLIDES = {
  "1.7.9": [
    { icon: Sparkles, tint: "from-primary/40", title: "Welcome to 1.7.9", text: "A big one. Here's a quick look at what's new. It takes about a minute.", points: ["Smarter movie cards", "Make any poster", "Genres your way"] },
    { icon: RectangleVertical, tint: "from-sky-500/40", title: "Movie cards, reimagined", text: "Cards now open with a flip, zoom-pop or slide-up and fit more on screen without hiding anything.", points: ["Compact or Comfortable size", "Cast shows 10, then \"+N more\"", "Long synopsis? Tap \"more\""] },
    { icon: Image, tint: "from-fuchsia-500/40", title: "Make any poster", text: "No poster online? Auto-make one in Classic, Neon, Minimal or Retro, or grab a still from the video itself.", points: ["Pick from a strip of 6 stills", "Add a tagline like \"Summer 2004\"", "Poster tools fold away when not needed"] },
    { icon: Tags, tint: "from-amber-500/40", title: "Genres your way", text: "Tools → Manage genres lets you create, rename, merge or remove genres, and add one to many titles at once.", points: ["Give each genre a colour", "Colour dots under every poster", "Lock a title's genres from TMDB refreshes"] },
    { icon: Projector, tint: "from-rose-500/40", title: "A livelier Lobby", text: "Lobby Mode now dissolves, wipes, irises and slow-zooms between posters, with smooth background changes.", points: ["Choose which effects to use", "\"Coming Soon\" cards for this week's additions", "A small on-screen clock"] },
    { icon: CheckCheck, tint: "from-emerald-500/40", title: "Clear uncertain matches fast", text: "Tap \"Yes, correct\" and the card closes, then jump straight to the next uncertain title.", points: ["Next uncertain →", "Auto-made posters in Match Helper", "Same colour schemes everywhere"] },
    { icon: Gauge, tint: "from-cyan-500/40", title: "Calmer library updates", text: "Copying files in? Only the folder that changed is checked, and the start-up check waits until you pause.", points: ["Optional Quiet start", "Update notice sits up top, out of the way", "Messages stack neatly and clear quickly"] },
    { icon: FolderCog, tint: "from-violet-500/40", title: "Easier folder housekeeping", text: "Manage Folders stays open while you rename and remove, and you can tick several folders to remove at once.", points: ["Bulk folder remove", "Tidier toolbar and Settings", "Resizable sidebar"] },
    { icon: BookOpen, tint: "from-primary/40", title: "That's the tour", text: "Every feature is explained in the updated User Guide. You can replay this tour any time from Settings → About.", points: [], last: true },
  ],
};

export const OPEN_TOUR_EVENT = "obsidian-open-tour";
