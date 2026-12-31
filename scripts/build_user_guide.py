"""Builds the Obsidian Cinema User Guide PDF.

Screenshots: drop PNG/JPG files named after a placeholder id (e.g. 01-installer.png)
into /app/docs/guide_screenshots/ and re-run; matching placeholders are replaced.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
                                Table, TableStyle, Image, KeepTogether, NextPageTemplate)
from reportlab.platypus.tableofcontents import TableOfContents

VERSION = "1.8.0"
OUT = "/app/frontend/public/Obsidian-Cinema-User-Guide.pdf"
SHOTS = "/app/docs/guide_screenshots"

F = "/usr/share/fonts/truetype/liberation/"
pdfmetrics.registerFont(TTFont("Sans", F + "LiberationSans-Regular.ttf"))
pdfmetrics.registerFont(TTFont("Sans-Bold", F + "LiberationSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Sans-Italic", F + "LiberationSans-Italic.ttf"))
pdfmetrics.registerFont(TTFont("Mono", F + "LiberationMono-Regular.ttf"))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("Sans", normal="Sans", bold="Sans-Bold", italic="Sans-Italic", boldItalic="Sans-Bold")

CRIMSON = colors.HexColor("#E11D48")
INK = colors.HexColor("#111318")
GREY = colors.HexColor("#5B616E")
LIGHT = colors.HexColor("#F4F5F7")

S = {
    "h1": ParagraphStyle("h1", fontName="Sans-Bold", fontSize=20, leading=25, textColor=INK, spaceBefore=4, spaceAfter=10),
    "h2": ParagraphStyle("h2", fontName="Sans-Bold", fontSize=13, leading=17, textColor=CRIMSON, spaceBefore=12, spaceAfter=5),
    "body": ParagraphStyle("body", fontName="Sans", fontSize=10, leading=14.5, textColor=INK, spaceAfter=6),
    "bullet": ParagraphStyle("bullet", fontName="Sans", fontSize=10, leading=14.5, textColor=INK, leftIndent=14, bulletIndent=3, spaceAfter=3),
    "step": ParagraphStyle("step", fontName="Sans", fontSize=10, leading=14.5, textColor=INK, leftIndent=18, bulletIndent=2, spaceAfter=3),
    "note": ParagraphStyle("note", fontName="Sans", fontSize=9.5, leading=13.5, textColor=INK),
    "small": ParagraphStyle("small", fontName="Sans", fontSize=8.5, leading=11, textColor=GREY),
    "toc1": ParagraphStyle("toc1", fontName="Sans", fontSize=10.5, leading=17, leftIndent=0, textColor=INK),
}

story = []
chapter_no = [0]


def h1(text):
    chapter_no[0] += 1
    p = Paragraph(f"{chapter_no[0]}. {text}", S["h1"])
    p._toc = f"{chapter_no[0]}. {text}"
    story.append(p)


def h2(text):
    story.append(Paragraph(text, S["h2"]))


def p(text):
    story.append(Paragraph(text, S["body"]))


def bullets(items):
    for t in items:
        story.append(Paragraph(t, S["bullet"], bulletText="\u2022"))
    story.append(Spacer(1, 4))


def steps(items):
    for i, t in enumerate(items, 1):
        story.append(Paragraph(t, S["step"], bulletText=f"{i}."))
    story.append(Spacer(1, 4))


def box(text, kind="tip"):
    tint = {"tip": colors.HexColor("#ECFDF5"), "warn": colors.HexColor("#FFF7ED"), "info": colors.HexColor("#EFF6FF")}[kind]
    edge = {"tip": colors.HexColor("#10B981"), "warn": colors.HexColor("#F59E0B"), "info": colors.HexColor("#3B82F6")}[kind]
    label = {"tip": "Tip", "warn": "Important", "info": "Note"}[kind]
    t = Table([[Paragraph(f"<b>{label}:</b> {text}", S["note"])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), tint), ("LINEBEFORE", (0, 0), (0, -1), 3, edge),
                           ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                           ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    story.append(t)
    story.append(Spacer(1, 8))


def shot(sid, caption):
    for ext in (".png", ".jpg", ".jpeg"):
        path = os.path.join(SHOTS, sid + ext)
        if os.path.exists(path):
            from PIL import Image as PILImage
            src = PILImage.open(path).convert("RGB")
            src.thumbnail((1800, 1800))
            tmp = os.path.join("/tmp", sid + "-guide.jpg")
            src.save(tmp, "JPEG", quality=82, optimize=True)
            img = Image(tmp)
            ratio = img.imageHeight / float(img.imageWidth)
            w = 170 * mm
            h = w * ratio
            if h > 125 * mm:
                h = 125 * mm
                w = h / ratio
            img.drawWidth, img.drawHeight = w, h
            frame = Table([[img]], colWidths=[w + 2])
            frame.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#C9CDD4")),
                                       ("LEFTPADDING", (0, 0), (-1, -1), 1), ("RIGHTPADDING", (0, 0), (-1, -1), 1),
                                       ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
            story.append(KeepTogether([frame, Spacer(1, 3), Paragraph(caption, S["small"]), Spacer(1, 8)]))
            return
    t = Table([[Paragraph(f"<b>SCREENSHOT {sid}</b><br/>{caption}", ParagraphStyle("ph", parent=S["small"], alignment=1))]],
              colWidths=[170 * mm], rowHeights=[38 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#C9CDD4"), None, (4, 3)),
                           ("BACKGROUND", (0, 0), (-1, -1), LIGHT), ("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    story.append(t)
    story.append(Spacer(1, 10))


def table(rows, widths):
    th = ParagraphStyle("th", parent=S["note"], textColor=colors.white, fontName="Sans-Bold")
    data = [[Paragraph(c, th if i == 0 else S["note"]) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=[w * mm for w in widths], repeatRows=1)
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), INK), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                           ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D9DCE1")),
                           ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
                           ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    story.append(t)
    story.append(Spacer(1, 8))


# ───────────────────────── Content ─────────────────────────

h1("Welcome")
p("Obsidian Cinema is a Windows desktop app that turns the movie and TV files you already own into a beautiful, "
  "searchable library with posters, cast, ratings and one-click playback. Instead of scrolling through endless folders "
  "in Windows Explorer, you browse your collection as a poster wall.")
box("Obsidian Cinema does not supply, stream or download any movies. It organizes and plays the video files that are "
    "already on your own drives, USB disks or network storage (NAS).", "info")
h2("What you need")
bullets(["A Windows 10 or Windows 11 PC.",
         "Your own video files (MP4, MKV, AVI, MOV, WMV, FLV, WEBM, M4V, MPG, MPEG, 3GP or TS).",
         "A free TMDB API key, used to fetch posters, cast and ratings (see Getting a free TMDB API key).",
         "A video player such as the Windows Media Player, VLC or MPC-HC. Obsidian Cinema opens files in your default player."])
h2("Free and Pro")
table([["", "Free", "Pro (one-time $25)"],
       ["Library size", "Organize up to 500 of your own files", "No limit on library size"],
       ["Collections", "Up to 3", "Unlimited"],
       ["All other features", "Included", "Included, plus priority support"]], [40, 62, 68])
p("If a Free library ends up with more than 500 titles (for example after a Pro licence ends), you keep every title, but you can\u2019t add more, "
  "and Lobby Mode, Cast &amp; Director Insights and automatic detail fetching pause until you upgrade.")

h1("Installing Obsidian Cinema")
steps(["Download the installer from the Obsidian Cinema website (Download for Windows).",
       "Run the downloaded <b>.exe</b> file. If Windows SmartScreen shows \u201cWindows protected your PC\u201d, click "
       "<b>More info</b> and then <b>Run anyway</b>.",
       "Follow the installer. Obsidian Cinema opens when it finishes and adds a Start menu and desktop shortcut."])
shot("01-installer", "First launch: the welcome guide on an empty library.")
box("Open Obsidian Cinema normally. Avoid \u201cRun as administrator\u201d: Windows hides mapped network drives from "
    "programs run as administrator, so your NAS drives may not appear.", "warn")
h2("Updates")
p("The app checks for updates automatically and downloads them quietly in the background. When one is ready, a small "
  "<b>Restart to update</b> notice appears \u2014 or just keep going and it installs next time you close the app. You can also check at any time "
  "in <b>Settings \u203a App Updates \u203a Check for Updates</b>. After an update, a <b>What\u2019s New</b> window lists the changes. Occasional announcements appear as a slim <b>news banner</b> at the top of the app; click the X to hide one.")

h1("Getting a free TMDB API key")
p("The Movie Database (TMDB) provides the posters, plots, cast, genres and ratings shown in your library. A personal key "
  "is free and takes a couple of minutes.")
steps(["Create a free account at <b>themoviedb.org</b> and sign in.",
       "Open your account <b>Settings \u203a API</b> and request an API key (choose \u201cDeveloper\u201d, personal use).",
       "Copy the <b>API Key</b> (the short key, not the long \u201cRead Access Token\u201d).",
       "In Obsidian Cinema open <b>Settings \u203a TMDB API Key</b>, paste the key and save."])
shot("02-tmdb-key", "Settings \u203a TMDB API Key with a key saved.")
p("Until a key is added, the library shows an \u201cAdd your TMDB API key\u201d banner and titles appear without posters.")

h1("Adding your collection")
p("When your library is empty, the Library page shows a three-step welcome guide. There are three ways to add files:")
table([["Method", "Best for", "Rescanned by Update Library?"],
       ["<b>Tools \u203a Add folder\u2026</b>", "Your movie or TV folders \u2013 one, or several at once", "Yes"],
       ["<b>Drag and drop</b> a folder onto the window", "Quick adding from Windows Explorer", "Yes"],
       ["<b>Tools \u203a Add files\u2026</b> (or drop single files)", "A few loose files, e.g. one film in Downloads", "No"]], [62, 62, 46])
h2("Add Folder, step by step")
steps(["Open <b>Tools</b> and choose <b>Add folder\u2026</b> (on a brand-new library, use the <b>Add your first folder</b> button).",
       "<b>Step 1 \u2013 choose what the folder contains</b>: Movies, TV Shows, Documentaries or Animations. "
       "The Scan button stays greyed out until you choose.",
       "<b>Step 2 \u2013 pick the folder</b>: click a drive and open folders, or type a path such as <font face='Mono'>E:\\TV Shows</font> "
       "or <font face='Mono'>\\\\NAS\\Media</font> and press <b>Enter</b>. You can also click <b>Choose with Windows\u2026</b> "
       "to use the normal Windows folder picker.",
       "To add more folders of the same type, click <b>Add another folder</b> and pick the next one. "
       "<b>Choose with Windows\u2026</b> also lets you tick several folders at once.",
       "Click <b>Scan</b>. Every subfolder, such as seasons and extras, is included.",
       "Posters, cast and ratings are fetched automatically in the background."])
shot("03-add-folder", "The Add Folder window: Step 1 type picker, path box, drive list and Scan button.")
box("Add the top folder of a collection (for example <font face='Mono'>E:\\TV Shows</font>) rather than single seasons. "
    "Update Library then finds new episodes and seasons for you.", "tip")
h2("Recommended folder layout")
p("Obsidian Cinema reads names like <font face='Mono'>Movie Title (2010).mkv</font> and "
  "<font face='Mono'>Show Name\\Season 1\\S01E01.mkv</font> most reliably.")
table([["Type", "Example"],
       ["Movies", "<font face='Mono'>E:\\Movies\\Inception (2010)\\Inception (2010).mkv</font>"],
       ["TV Shows", "<font face='Mono'>E:\\TV Shows\\Severance\\Season 1\\Severance S01E01.mkv</font>"],
       ["Multi-part films", "<font face='Mono'>Film (1999) Part 1.mkv</font>, <font face='Mono'>Film (1999) Part 2.mkv</font>"]], [36, 134])

h1("Folder types and categories")
p("Every library folder has a type: <b>Movies</b>, <b>TV Shows</b>, <b>Documentaries</b> or <b>Animations</b>. "
  "The type decides which category its titles appear in and how files are grouped (TV shows become one card per show).")
bullets(["The coloured category buttons in the library bar filter by type; each opens a list of its folders.",
         "The header shows a count per category, e.g. \u201c18,000 Movies \u00b7 1,240 TV Shows \u00b7 6 folders\u201d.",
         "Change a folder\u2019s type in <b>Manage Folders</b> (the button at the top of the Library, next to Update Library)."])
h2("Manage Folders")
p("<b>Manage Folders</b> lists every library folder. Rename (point it at a new path) or remove folders one after another \u2014 the window stays open while you work. "
  "To remove several at once, tick the box beside each folder: a bar shows how many folders and titles are ticked, with <b>Tick all</b>, <b>Clear</b> and <b>Remove</b>. Removing a folder takes its titles out of the library; files on your drives are never deleted.")
h2("Moving a single title to another category")
steps(["Hover a poster and click the <b>\u22ee</b> button in its top-right corner.",
       "Choose <b>Move to</b> Movies, TV Shows, Documentaries or Animations.",
       "To move many at once, open <b>Tools \u203a Select titles</b>, click the posters, then use <b>Move to\u2026</b> in the bar at the bottom."])
p("Your choice sticks, even after Update Library. Choose <b>Back to folder\u2019s type</b> to undo it.")

h1("Browsing the library")
shot("04-library", "The Library page: title with folder count, Update Library / Tools, and the library bar.")
p("Your whole collection loads when the app opens. To keep scrolling smooth with thousands of titles, posters appear 100 at a time and the next 100 load on their own as you scroll down. Search, filters, sorting and counts always cover the entire library.")
p("When a sidebar <b>Quick Filter</b> is on (No Rating, Favorites, \u2026), the active filter shows a pulsing yellow dot and a small glowing reminder such as <b>\u201cNo Rating filter on\u201d</b> sits beside the search box. Searching while it is on only looks inside that filter. Click the reminder to switch the filter off and see your whole library. If a search finds nothing inside the filter but does find titles elsewhere, you\u2019ll see <b>\u201cFound 3 titles outside this filter \u2014 show them?\u201d</b>; click it to drop the filter and keep your search.")
p("Open this guide any time from <b>User Guide</b> in the sidebar or any <b>(?)</b> icon. Want more room for posters, or longer folder names in the sidebar? Drag the sidebar\u2019s right edge to make it narrower or wider. Double-click the edge to put it back to normal. Your width is remembered.")
h2("The header")
p("Your 24 newest titles stand on the <b>New Arrivals</b> shelf at the top of the library as DVD and Blu-ray case spines. "
  "Hover a case to slide out its cover, click it to open the title, or click the heading to fold the shelf away. Can\u2019t decide? <b>Pick something for me</b> pulls a random case off the shelf, favouring titles you haven\u2019t played yet. "
  "Prefer it out of the way? Use <b>Move Shelf to Side Drawer</b> to tuck it into a tab on the right edge, or hide it in <b>Settings \u203a Library Visual Effects \u203a \u201cNew Arrivals\u201d shelf</b>.")
p("Shows how many library folders you have, plus two buttons: <b>Update Library</b> and <b>Tools</b>. <b>Tools</b> starts with <b>Add folder\u2026</b> and <b>Add files\u2026</b>. "
  "The Tools button shows an amber badge when something needs your attention.")
h2("The library bar")
bullets(["<b>Search</b> by title, year or actor. Click <b>Smart</b> in the search bar to describe a movie instead, e.g. <i>shark</i>, <i>fast car movies</i> or <i>relationships with prisoners</i>. Smart Search reads synopses, taglines, genres and TMDB story tags, understands related words (cars also finds racing and car chases), and lists the best matches first. It works offline. Hover the small <b>(i)</b> beside it for a reminder. Story tags are gathered quietly in the background for matched titles, a few per second, and pause while the library updates.",
         "<b>All</b> and the category buttons filter by type or folder.",
         "<b>Genre</b> and <b>Sort</b> (Recently Added, Title, Year, Rating, by Directory and more).",
         "Status chips appear while tasks run (e.g. \u201cEnriching 34%\u201d with a Pause button) or when drives are offline.",
         "The bar stays at the top of the screen as you scroll, and shrinks to one slim row after you scroll a little.",
         "Short messages appear in the bottom-right corner, stacked neatly above the status bar. They clear after a few seconds, or click \u00d7 to dismiss one."])
shot("10-smart-search", "Smart Search: typing \u201cocean\u201d finds films by their story, not just their title")
h2("Language")
p("Click the flag in the top bar to switch Obsidian Cinema between 12 languages: English, Deutsch, Espa\u00f1ol, Fran\u00e7ais, \u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430, Portugu\u00eas (Brasil), Italiano, Polski, Nederlands, \u0420\u0443\u0441\u0441\u043a\u0438\u0439, Simplified Chinese and Japanese. English is the default, and your choice is remembered.")
bullets(["The menus, movie cards, Settings, Stats, Lobby Mode, Franchise Vault, dialogs, messages and the What\u2019s New tour all follow the language you pick.",
         "<b>Movie details follow it too</b>: titles, synopses, taglines and posters come from TMDB in that language when TMDB has them. If it doesn\u2019t, the English details stay.",
         "The Obsidian Cinema website and your online account page offer the same 12 languages from the flag in their top bar.",
         "On first launch a small tip under the flag points you to it, and offers your computer\u2019s language in one click.",
         "Before movie details change, the app asks: <b>Switch, with movie details</b>, <b>Menus only</b> (just the app\u2019s text changes) or <b>Cancel</b>.",
         "<b>Your English details are always safe.</b> The first time details change, the app keeps an English copy of every title, synopsis, tagline and poster. Switching back to English puts them back instantly, with no waiting and no internet needed. Anything you edited in the meantime stays as you left it.",
         "After you switch, your library updates quietly in the background, a few titles per second. A small pill in the corner shows the progress.",
         "Titles you renamed yourself, custom entries and posters you picked or made yourself are never replaced. Genre names are shown in your language too, while your genre filters, colours and genre manager keep working exactly as before.",
         "Counts and numbers follow the language as well: plural endings change with the number (1 постер, 4 постери, 5 постерів) and numbers use the local style, such as 3.000 and 7,5 in German."])
h2("Quick Filters (sidebar)")
p("Favorites, No Poster, No Rating, No Year, No Genre, No Match, Custom Entries, Franchises (once series are found), Recently Added and, when a drive is missing, Offline Drives. "
  "The active filter gets a pulsing yellow dot, and a small reminder above the posters lets you clear it in one click.")
h2("Posters and favourites")
bullets(["Click a poster to open its details. Hover and click <b>Play</b> to start it straight away.",
         "Click the star to add a favourite.",
         "Hovering a poster tilts it and tints the whole window with its colours, including behind the sidebar. Large libraries use lighter effects automatically "
         "(see Settings \u203a Library Visual Effects).",
         "Use the <b>Poster glow</b> slider in Settings \u203a Library Visual Effects to make the glow stronger, softer or turn it off, and <b>Glow colour</b> to follow each poster\u2019s colours or always use your accent theme colour. One-tap presets (<b>Cinema</b>, <b>Neon</b>, <b>Calm</b>, <b>Off</b>) set both at once."])

h1("Title details and playback")
shot("05-details", "The details window with poster, plot, cast, ratings and Play button.")
p("Click any poster to open its details card. The card opens with an animation: a <b>Flip</b> (the poster turns over), a <b>Zoom-pop</b> or a <b>Slide-up</b>. "
  "Choose the style, when it plays (opening, closing, both or off) and how fast in <b>Settings \u203a Library Visual Effects \u203a Card opening</b>.")
bullets(["<b>Beside the poster</b>: title, year, rating (with where it came from: TMDB, or IMDb via Wikidata), tagline, age rating, runtime, director, IMDb link, the collection it belongs to and its genres.",
         "<b>Synopsis</b>: long plots are shortened to a few lines; click <b>more</b> to read it all, or click the text itself to edit it.",
         "<b>Cast</b>: round photo tiles with each actor\u2019s role. The first 10 show; click <b>+12 more</b> (the real number) for the full cast. Click any actor or the director to see their films in your library and films you don\u2019t have yet.",
         "<b>Poster bar</b>: a slim <b>Poster</b> bar with <b>Search TMDB</b>, <b>Image URL</b>, <b>Local File</b> and <b>Auto-make</b>. The panel only opens when you pick one; click it again (or the \u2303 arrow) to fold it away. See the Posters chapter.",
         "<b>File path</b>: shown in one line with small buttons to copy it and to open its folder in Explorer.",
         "<b>Collections and AI picks</b> share one line: click a collection chip to add or remove the title, <b>New collection</b> to make one, or <b>AI picks: more like this</b> for suggestions.",
         "<b>Play</b> opens the file in your default video player. Beside it: <b>Merge</b> (combine other cards into this one as parts), <b>Reset</b> (clear the match so it can be matched again) and <b>Remove</b> (takes it out of the library; your file stays on disk). Hover a button to see its full description.",
         "Close the card with the red X, Esc or a click outside."])
p("<b>Card size:</b> choose <b>Compact</b> (fits everything in less space) or <b>Comfortable</b> (wider, bigger poster, larger text, longer synopsis preview) "
  "in <b>Settings \u203a Library Visual Effects \u203a Movie card size</b>, or with the small expand icon beside the red X on any card.")
p("<b>Uncertain matches:</b> when the app wasn\u2019t sure it found the right film, the card asks <b>Is this the right movie?</b>. "
  "Click <b>Yes, correct</b> and the card closes; a message then offers <b>Next uncertain \u2192</b> so you can clear them one after another.")
p("Click the small pulsing button in the poster\u2019s lower corner to see the poster full size. Use the arrows or \u2190 \u2192 keys to flip through the titles in your current view. "
  "<b>Slideshow</b> (or Space) flips through posters automatically: 6, 10 or 15 seconds each, with shuffle.")

h1("Posters: finding and making your own")
p("Open a title and use the <b>Poster</b> bar on its card:")
table([["Tool", "What it does"],
       ["Search TMDB", "Shows other posters for the film so you can pick a different one."],
       ["Image URL", "Paste a link to any poster image on the web."],
       ["Local File", "Pick a poster image from your PC. Keep them in one folder (e.g. Pictures\\MoviePosters) so they aren\u2019t moved or deleted."],
       ["Auto-make", "Draws a poster for you \u2014 ideal for home videos and titles that will never match."]], [36, 134])
h2("Auto-make looks")
bullets(["Nine designed looks draw a poster from the title and year: <b>Classic</b>, <b>Neon</b>, <b>Minimal</b>, <b>Retro</b>, <b>Noir</b> (spotlight, blind shadows and film grain), <b>Pulp</b> (old paperback with halftone dots), <b>Bold blocks</b> (Swiss-style colour blocks with a giant year), <b>Film strip</b> and <b>Marquee</b> (a lit cinema sign). Long titles shrink to fit. Click <b>New colours</b> for another colour scheme.",
         "<b>Video still</b> builds the poster from a frame of the video itself. Six stills from across the video appear in a strip; click the one you like best, or <b>New set of stills</b> for six more. It skips black and washed-out frames, then adds a cinematic colour grade, the title, year and tagline.",
         "Add an optional <b>tagline</b> such as \u201cSummer 2004\u201d, then click <b>Use this poster</b>.",
         "The same looks are available in Match Helper\u2019s custom entries."])
box("A few older formats (such as some AVI/XviD files) can\u2019t be read for stills. A short note says so \u2014 use another look for those.", "info")

h1("Genres")
h2("Managing genres")
p("Open <b>Tools \u203a Manage genres</b> to see every genre and how many titles use it.")
bullets(["<b>Create</b>: type a name such as Christmas or Anime and click <b>Add genre</b>. It appears in every title\u2019s genre list.",
         "<b>Rename everywhere</b> with the pencil. Typing a name that already exists merges the two.",
         "<b>Merge</b> with the merge icon, e.g. fold Family into Comedy.",
         "<b>Remove</b> with the bin: takes the genre off every title (the titles stay).",
         "<b>Add to many titles</b> with <b>+</b>: search, tick titles (or <b>Tick all shown</b>) and add the genre to all of them at once."])
p("Renames, merges and removals are remembered, so refreshing details from TMDB won\u2019t bring the old genres back.")
h2("Genre colours and dots")
p("Every genre has its own colour. Change it by clicking the dot beside a genre in Manage genres (\u00d7 returns to the built-in colour). "
  "Colours show on the genre chips on movie cards, as dots in the <b>Genre</b> filter, on the genre badge in the pinned bar, and as tiny dots under each poster in the library (hover them to see the names).")
h2("Genres on a single title")
p("Add or remove genres on any card with the chips and <b>+ Add</b>. Once you change them by hand, the title\u2019s genres are marked <b>Kept</b> (with a small lock) and survive TMDB refreshes. Click <b>Kept</b> to unlock them; <b>Reset</b> also unlocks.")

h1("Lobby Mode")
p("Lobby Mode turns your PC or a spare TV into a cinema foyer: full-screen posters over a soft blurred background, a <b>Now Showing</b> banner and a small clock and date in the corner. "
  "Open it from <b>Lobby Mode</b> in the sidebar or from the enlarged poster, then choose:")
bullets(["<b>Playlist</b>: All titles, Favourites, the current view, a collection or a genre; plus shuffle and speed.",
         "<b>Random effects</b> or <b>Simple fade</b>. With Random effects each poster arrives with a dissolve, fade, wipe, iris, zoom-through or blinds, then slowly zooms, pans or drifts. Tick or untick each <b>Arrival</b> and <b>While on screen</b> effect to keep only the ones you like.",
         "<b>Coming Soon</b>: after every three posters, a <b>Coming Soon</b> card under a glowing marquee shows something you added in the last 7 days. The button shows how many titles qualify."])
p("Move the mouse to show the controls; press Esc or the X to leave.")

h1("Fixing matches")
box("If a title shows the wrong movie, open <b>Tools \u203a Check uncertain matches</b> to pick the right one. Titles with apostrophes, dashes or \u201c&amp;\u201d "
    "(Ocean\u2019s Eleven, Spider-Man, Fast &amp; Furious) are automatically retried without them.", "tip")
h2("Match Helper: titles with no match")
p("Open <b>Tools \u203a Match Helper</b> (or <b>Open Match Helper</b> while the <b>No Match</b> filter is on). <b>Retry all automatically</b> searches again for every one. Then:")
bullets(["<b>One by one</b>: each title shows why it may not have matched (no year in the name, looks like a TV episode, words run together, extra words, accents\u2026) with a tip, plus a pick list of likely matches. Click the right poster, or edit the search and year and search again.",
         "<b>All no-match titles</b>: a table of every title with its likely reason. Click <b>Find</b> to open it one by one.",
         "<b>Make custom entry</b>: for home videos and films that will never match. Upload your own poster or auto-make one (all looks, colours and tagline), and fill in title, year, genres, cast, runtime and synopsis. Custom entries appear under the <b>Custom Entries</b> sidebar filter and are never replaced by automatic matching.",
         "<b>Already filled in a title yourself?</b> Open its movie card and click <b>Mark as custom entry</b> (next to Reset). It keeps everything you added and takes the title off the No Match list in one click; <b>Undo</b> appears in the message if you change your mind. If the card has no poster yet, the Custom entry form opens instead so one can be made."])

h1("TV shows, seasons and multi-part titles")
bullets(["In a TV Shows folder each show becomes one card. Open it to see seasons and episodes and play any of them.",
         "Files named Part 1, Part 2 (or CD1, CD2) are combined into one card; Play asks which part to start.",
         "Extras and bonus folders are kept with their show or film.",
         "<b>Tools \u203a Combine multi-part titles</b> suggests files that belong together. After Update Library, new episodes "
         "for existing shows are offered for merging.",
         "<b>Merge by hand</b>: on any card, click the stacked-layers button next to Play. <b>Merge others into this card</b> lets you tick other cards to add as parts; "
         "<b>Merge this card into another</b> lets you pick the card it belongs to, and this card becomes one of its parts (that card keeps its poster and details). "
         "No files are moved, and <b>Split into separate cards</b> undoes it."])
shot("06-tv-show", "A TV show\u2019s details window, scrolled to its seasons and episodes \u2013 each one can be played.")

h1("Keeping your library up to date")
box("<b>The easy way:</b> just copy new films or episodes into a folder you\u2019ve already added. Obsidian Cinema checks your "
    "folders each time it opens and picks up new files the moment you drop them in \u2014 no need to add the folder again. "
    "Name files like <b>Movie Title (2019).mkv</b> or <b>Show Name S01E02.mkv</b> for the best matches. "
    "You can switch this off in <b>Tools \u203a Update library automatically</b> in the Library.", "tip")
p("How automatic updating stays out of your way:")
bullets(["<b>At start-up</b> the check waits until you stop clicking, typing or scrolling for a few seconds (and runs within 2 minutes regardless). It runs in the background, so the window keeps responding even on very large libraries.",
         "<b>Quiet start</b> (under Update library automatically) waits a full minute after opening before checking, so the app is ready instantly.",
         "<b>While you copy files in</b>, only the folder that changed is checked, once copying pauses for a few seconds (or once a minute during a very long copy). Changes that arrive during a check are bundled into one follow-up check.",
         "A slim pill beside the search bar shows <b>Updating library \u00b7 2/12</b> while it works (with a note to expect a brief slowdown on very big libraries), then <b>Library updated</b> with a summary such as \u201c3 added\u201d."])
p("To check by hand at any time, click <b>Update Library</b>. It rescans every library "
  "folder, including subfolders, then:")
bullets(["adds new video files and matches them with TMDB;",
         "removes titles whose files you deleted;",
         "offers to merge new episodes into the shows you already have."])
box("Files added with <b>Add files\u2026</b> are not inside a library folder, so Update Library does not look next to them. "
    "If you added TV seasons one at a time, add the show\u2019s main folder once with <b>Tools \u203a Add folder</b>. Existing "
    "titles are not duplicated.", "warn")
p("If a drive or NAS can\u2019t be reached during Update Library, its titles are kept and a message says which folder was "
  "skipped. Connect it and click Update Library again.")
h2("Metadata tools (Tools menu)")
table([["Tool", "What it does"],
       ["Fill in missing info", "One click: downloads missing posters, adds cast, director and runtime, then fills missing ratings, years and genres (TMDB, with Wikidata as a backup)."],
       ["Match Helper", "Works through titles with no match: reasons, likely matches, <b>Retry all automatically</b>, and custom entries."],
       ["Manage genres", "Create, rename, merge, remove and colour genres, and add one to many titles at once."],
       ["Auto-fill missing info", "Turns background filling on or off."],
       ["Check uncertain matches", "Shows titles the app was unsure about so you can confirm them."],
       ["File names with a different year", "Offers to rename files whose year differs from TMDB. You confirm before anything is renamed."],
       ["Export list as PDF", "Creates a printable list of the titles currently shown, in your chosen language and number style (accented, Cyrillic, Chinese and Japanese titles print correctly)."]], [52, 118])

h1("Drives, network storage and offline drives")
bullets(["Add folder lists every drive letter, including USB, external and mapped network drives.",
         "Network shares can be typed directly, e.g. <font face='Mono'>\\\\NAS\\Media</font>.",
         "The app checks your drives when it opens, every minute and after Update Library."])
h2("When a drive is disconnected")
bullets(["Its titles stay in the library, dimmed, with a <b>Drive offline</b> badge. Play waits until the drive is back.",
         "An amber chip such as \u201c2 drives offline\u201d appears in the library bar, and <b>Offline Drives</b> appears under Quick Filters. "
         "Both show the missing titles grouped by drive.",
         "When the drive returns, the badges clear and a \u201cback online\u201d message appears."])
h2("Drive nicknames")
p("Give drives friendly names such as \u201cBlue USB\u201d or \u201cLiving-room NAS\u201d using the pencil next to a drive in the "
  "Offline Drives view or in <b>Manage Directories \u203a Drives</b>. Names follow the drive letter or share path.")
shot("07-drives", "Manage Directories: folders with their types, and the Drives list with nicknames (E:\\ is offline).")

h1("Collections, Stats and insights")
h2("Collections")
p("Group titles into your own collections (for example \u201cChristmas\u201d or \u201cKids\u201d) from the <b>Collections</b> page or a "
  "title\u2019s details. Free accounts can create up to 3 collections; Pro is unlimited.")
h2("Franchise Vault: sequels, prequels and series")
shot("09-franchise-vault", "The Franchise Vault: progress rings, a gold Complete badge and highlights along the top")
p("Every matched movie is checked in the background for the series it belongs to (for example \u201cAlien Collection\u201d). Open the "
  "<b>Franchise Vault</b> from <b>Tools</b>, from the <b>Franchises</b> quick filter in the sidebar (which shows just those films, grouped by series in release order), "
  "or by clicking the franchise name on any movie card.")
bullets(["<b>Tiles</b>: each franchise shows a fan of its posters and a progress ring, e.g. 2/4. When you own every released part the ring turns gold and a <b>Complete</b> badge appears.",
         "<b>Top row</b>: how many franchises you own, how many are complete, your longest series and the one closest to complete.",
         "<b>Inside a franchise</b>: every part in release order. Yours open their movie card when clicked; parts you don\u2019t own are faded and marked <b>Missing</b>, and announced sequels show <b>Coming</b> with their year.",
         "<b>Missing films</b> tab: one list of every part you\u2019re missing, across all franchises \u2014 handy for shopping.",
         "<b>Binge Clock</b>: how long the parts you own take back-to-back.",
         "<b>Watch in order</b> plays the first part; on its movie card, <b>Next in series</b> plays the following one.",
         "<b>Franchise night</b> starts Lobby Mode with just that series, in order.",
         "<b>Movies only</b>: series come from TMDB\u2019s movie collections, so TV shows never appear in the Vault, the Franchises filter, Next in series or the Stats card. TV shows are still checked in the background, but only for the story tags Smart Search uses."])
p("While the app is fetching franchise and story information from TMDB, a small amber pill beside the search bar shows its progress (for example \u201cGetting franchise info from TMDB \u00b7 340/2,100\u201d) and warns that things may feel a little slower until it finishes. Its count includes your TV shows, because they are checked for story tags too, so it can be a little higher than your number of movies. It never covers buttons; click \u00d7 to hide it while it keeps working.")
shot("11-franchise-detail", "Inside a franchise: parts in release order, a missing part faded, Binge Clock, Watch in order and Franchise night")
p("The Stats page also has a <b>Franchises</b> card with the same highlights plus your biggest franchise binge.")
h2("Stats")
p("Numbers count up and the colourful charts draw themselves in as you scroll to them.")
p("The <b>Stats</b> page shows counts and running time per type, library growth, ratings, decades, file formats and "
  "titles per folder, plus <b>Director Insights</b> and <b>Cast Insights</b> with clickable filmographies.")
shot("08-stats", "The Stats page with type statistics and Director Insights.")

h1("Settings")
table([["Section", "What you can change"],
       ["TMDB API Key", "Add or replace your key."],
       ["Appearance", "Accent colour theme (Crimson, Ocean Blue, Emerald and more) and poster size (S / M / L)."],
       ["Library Visual Effects", "Auto (lighter effects above 3,000 titles), Full or Lite; Poster glow and Glow colour; New Arrivals shelf; Movie card size (Compact / Comfortable); Card opening style (Flip, Zoom-pop, Slide-up), when it plays and its speed."],
       ["Library Management", "Backups and restore, Recently Deleted, collections, cast and genre data, poster cache and resetting the library."],
       ["How fast is my library?", "<b>Run speed check</b>: a two-second test of how quickly your library loads, searches, sorts and scrolls on this PC, with a tip if anything could be smoother."],
       ["License", "Activate or check your Pro license."],
       ["App Updates", "Check for and install updates."],
       ["About", "Open the User Guide, contact support, and see everything the app can do."]], [52, 118])

box("<b>Maintenance tools now live in the Library's Tools menu</b>, each on its own page: <b>Duplicate Detection</b>, "
  "<b>Update library automatically</b> (with Quiet start) and <b>Re-link Moved Files</b> under Library, <b>Find cards with missing files</b> "
  "under Needs your attention, and <b>Backup & Restore</b>, which is also still in Settings. <b>Back to Library</b> at the top of each page returns you.", "tip")

h2("Moved files and missing files")
p("<b>A whole folder moved (for example K:\\V to L:\\V)</b>")
steps(["In the Library open <b>Manage Folders</b> and click the pencil next to the folder (<b>Update path</b>).",
       "Click <b>Browse\u2026</b> and pick the folder's new location, or type the full path including the drive letter.",
       "The window shows an example of the new path and checks a few files really are there. Click <b>Update Path</b>; every card keeps its poster, rating and favourite."])
p("<b>Files moved around or renamed</b>")
p("Use <b>Tools \u203a Re-link Moved Files</b> in the Library when files were moved or renamed outside the app and their cards no longer play. Click <b>Add folders\u2026</b> and pick every folder or whole drive where the files are now (hold Ctrl to pick several), or click <b>Add my library drives</b>, then <b>Scan & Re-link</b> to scan them all in one go. Each file is matched to its old card by file name, or by title and year, and keeps all its details. Files without a card are added as new cards.")
p("<b>Find cards with missing files</b>")
p("<b>Tools \u203a Find cards with missing files \u203a Check all files</b> looks at every card and lists those whose file can\u2019t be found, marked <b>File missing</b> or <b>Broken path</b> (a path with no drive letter). Cards on drives that aren\u2019t plugged in are not counted. Remove them one by one or all at once; they go to Recently Deleted for 30 days. After a check, the Tools menu shows how many cards have missing files. If you moved the files instead, re-link them so the cards keep their details.")

h1("Backups and restoring")
p("Your library (titles, matches, favourites and collections) is saved on your PC. Make a backup regularly, and always "
  "before reinstalling Windows or moving to a new PC.")
h2("Automatic backups")
bullets(["Once a day, shortly after the app starts and while you're not busy, Obsidian Cinema saves a copy of your library inside the app. An empty library is never backed up.",
         "The <b>last 5 copies</b> are kept, plus your biggest one, so a few bad days can never push out a good backup.",
         "<b>Backup Now</b> in <b>Tools \u203a Backup & Restore</b> (also in <b>Settings \u203a Library Management</b>) adds another copy at any time.",
         "To go back, click <b>Restore</b> next to any copy (shown as Today, Yesterday or a date, with its movie count). Your current library is saved as a backup first, so a restore can be undone."])
h2("Backup files you keep yourself")
steps(["Open <b>Tools \u203a Backup & Restore</b> (or <b>Settings \u203a Library Management</b>) and click <b>Export to File</b>. The backup is saved to your Downloads folder as "
       "<font face='Mono'>obsidian-cinema-backup-YYYY-MM-DD.json</font>. Copy it somewhere safe, such as a USB stick or cloud folder.",
       "To restore, click <b>Import from File</b>, pick the backup file, review what it contains and confirm."])
p("Titles removed from the library go to <b>Recently Deleted</b> and can be restored for 30 days. Your video files on disk are "
  "never deleted by removing a title.")
box("Drive nicknames and visual-effect choices are stored on the PC and are not part of the backup file.", "info")

h1("Pro license")
steps(["Buy Pro on the website (one-time $25). Your license key is emailed to you and shown in your account dashboard.",
       "In the app open <b>Settings \u203a License</b> (or the activation page) and enter the key.",
       "The free limits are removed immediately."])
p("Each license is linked to one PC. To move it to a new PC, deactivate it on the old PC first, or contact support.")
p("<b>Works offline.</b> Activation needs the internet once. After that Pro keeps working with no internet connection, for as long as you like. "
  "When the app is online it checks the key quietly in the background; Pro is only switched off if the key is cancelled (for example after a refund).")

h1("Troubleshooting")
def faq(q, a):
    story.append(KeepTogether([Paragraph(f"<b>{q}</b>", S["body"]), Paragraph(a, S["body"]), Spacer(1, 2)]))
faq("Only some of my drives appear in Add folder.",
    "Update to version 1.7.3 or later, which lists every drive letter. Open the app normally rather than with \u201cRun as "
    "administrator\u201d, and make sure USB and network drives are connected. You can also type the path or use <b>Choose with Windows\u2026</b>.")
faq("Typing a path says the folder can\u2019t be found or opened.",
    "Press <b>Enter</b> or <b>Go</b> after typing. Check the spelling and that the drive is connected. For network storage use the "
    "full path, e.g. <font face='Mono'>\\\\NAS\\Media</font>. \u201cAccess denied\u201d means Windows won\u2019t let the app read that folder.")
faq("The Scan button is greyed out.",
    "Choose the folder type in Step 1 (Movies, TV Shows, Documentaries or Animations) and make sure a folder is selected.")
faq("New episodes don\u2019t appear after Update Library.",
    "Update Library only rescans library folders. Add the show\u2019s main folder with <b>Tools \u203a Add folder</b>, then run it again.")
faq("Update Library says some folders couldn\u2019t be opened, but all my drives are connected.",
    "Click <b>Show which</b> on the message, or the amber <b>folders skipped</b> chip in the library bar, to see each folder and why. "
    "\u201cAccess denied\u201d usually means a protected or private folder \u2013 if it holds media, right-click it in Explorer \u203a "
    "Properties \u203a Security and give your account Read access; otherwise click <b>Always skip this folder</b> so it\u2019s never scanned or flagged again (undo it under "
    "<b>Manage Directories \u203a Skipped folders</b>). Nothing is removed from your library because of these folders.")
faq("Titles have no posters.",
    "Add your TMDB API key (see Getting a free TMDB API key), then use <b>Tools \u203a Fill in missing info</b>. Check your internet connection.")
faq("A title is matched to the wrong movie.",
    "Open its details and use <b>Reset Metadata</b>, or <b>Tools \u203a Check uncertain matches</b>. Renaming the file to "
    "<font face='Mono'>Title (Year).ext</font> gives the best results.")
faq("A title shows \u201cDrive offline\u201d.",
    "Connect the drive or wake your NAS. The badge clears within about a minute, or straight away after Update Library.")
faq("Play does nothing or opens the wrong program.",
    "Obsidian Cinema uses your Windows default app for the file type. Right-click a video in Explorer \u203a Open with \u203a "
    "Choose another app, pick your player and tick \u201cAlways use this app\u201d.")
faq("The library feels slow with a very large collection.",
    "Set <b>Settings \u203a Library Visual Effects</b> to Lite or Auto (Auto already lightens effects above 3,000 titles), and try <b>Run speed check</b> in Settings for a tip. "
    "If it slows down right after opening, turn on <b>Quiet start</b>.")
faq("My PC slows down while I copy lots of files into my folders.",
    "Version 1.7.9 checks only the folder you are copying into, and waits until copying pauses. Update to 1.7.9 or later.")
faq("Movie cards don\u2019t animate when opening.",
    "Check <b>Settings \u203a Library Visual Effects \u203a Card opening</b> isn\u2019t set to Off. From 1.7.9 the animation plays even when Windows \u201cAnimation effects\u201d is turned off.")
faq("I reinstalled Windows or moved to a new PC.",
    "Install Obsidian Cinema, restore your backup file (see Backups and restoring) and re-activate Pro after deactivating it on the old PC.")

h1("Getting help")
p("Visit the Obsidian Cinema website for the FAQ and the latest version. If you need help, email support with your app version "
  "(shown in the status bar at the bottom right), a short description of the problem and, if possible, a screenshot.")

# ───────────────────────── Layout ─────────────────────────

PAGES = {}
KEYS = ["welcome", "install", "tmdb", "adding", "types", "browsing", "details", "posters", "genres", "lobby", "matching", "tv", "updating", "drives",
        "collections", "settings", "backups", "pro", "troubleshooting", "help"]


class Doc(BaseDocTemplate):
    def afterFlowable(self, f):
        if hasattr(f, "_toc"):
            PAGES[KEYS[int(f._toc.split(".")[0]) - 1]] = self.page
            key = "ch%d" % id(f)
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(f._toc, key, 0)
            self.notify("TOCEntry", (0, f._toc, self.page, key))


def cover(c, d):
    c.saveState()
    c.setFillColor(INK); c.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
    c.setFillColor(CRIMSON); c.rect(0, A4[1] * 0.52, 8 * mm, 60 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white); c.setFont("Sans-Bold", 34)
    c.drawString(25 * mm, A4[1] * 0.62, "Obsidian Cinema")
    c.setFont("Sans", 18); c.setFillColor(colors.HexColor("#E5E7EB"))
    c.drawString(25 * mm, A4[1] * 0.62 - 13 * mm, "User Guide")
    c.setFont("Sans", 11); c.setFillColor(colors.HexColor("#9CA3AF"))
    c.drawString(25 * mm, A4[1] * 0.62 - 24 * mm, f"For version {VERSION} \u00b7 Windows desktop app")
    c.drawString(25 * mm, 25 * mm, "A movie collection manager for the video files you already own.")
    c.restoreState()


def page(c, d):
    c.saveState()
    c.setStrokeColor(colors.HexColor("#E5E7EB")); c.line(20 * mm, 15 * mm, A4[0] - 20 * mm, 15 * mm)
    c.setFont("Sans", 8); c.setFillColor(GREY)
    c.drawString(20 * mm, 10 * mm, f"Obsidian Cinema User Guide \u00b7 v{VERSION}")
    c.drawRightString(A4[0] - 20 * mm, 10 * mm, str(d.page))
    c.restoreState()


def build():
    doc = Doc(OUT, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=20 * mm, bottomMargin=22 * mm,
              title="Obsidian Cinema User Guide", author="Obsidian Cinema")
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")
    doc.addPageTemplates([PageTemplate("cover", [frame], onPage=cover), PageTemplate("page", [frame], onPage=page)])
    toc = TableOfContents()
    toc.levelStyles = [S["toc1"]]
    flow = [NextPageTemplate("page"), PageBreak(), Paragraph("Contents", S["h1"]), toc, PageBreak()]
    # Each chapter starts on a new page
    for f in story:
        if hasattr(f, "_toc") and not f._toc.startswith("1. "):
            flow.append(PageBreak())
        flow.append(f)
    doc.multiBuild(flow)
    import json
    with open("/app/frontend/src/lib/guidePages.json", "w") as fh:
        json.dump(PAGES, fh, indent=1)


if __name__ == "__main__":
    os.makedirs(SHOTS, exist_ok=True)
    build()
    print("Wrote", OUT)
