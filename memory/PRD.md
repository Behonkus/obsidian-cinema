# Obsidian Cinema — Product Requirements Document

## Original Problem Statement
Build "Obsidian Cinema"—an installable Windows desktop app (Electron) that scans local/network drives for movie files, fetches metadata/posters from TMDB, and allows playback. A companion web app serves as an account portal for Google authentication, Stripe monetization for a Pro tier, and license key generation.

## Tech Stack
- **Frontend:** React, Tailwind CSS, Shadcn UI, Recharts, Custom CSS Keyframes
- **Backend:** FastAPI, official `stripe` Python SDK
- **Desktop:** Electron, electron-store (localStorage)
- **External APIs:** TMDB, OpenAI (via Emergent Key), Stripe
- **CI/CD:** GitHub Actions → Windows `.exe` installer (auto-builds on push to main)
- **Custom Domain:** `www.obsidiancinema.com`

## What's Been Implemented (Complete)
- Full web app (landing page, account dashboard, Google Auth, Stripe payments at $25)
- Full desktop app (scanning, TMDB metadata/cast, AI recommendations, stats, collections)
- SEO (meta/OG tags, JSON-LD, sitemap.xml, robots.txt)
- Custom color theme picker, daily movie quotes, StatusBar, Fun Effects
- Backup/Restore, file naming popup, Google Auth retry improvements
- Marketing materials, landing page copy (no screenshots, clean look)
- Free tier enforcement (500 movies, 3 collections) via activation page localStorage flag
- TMDB key stored per-user locally (not shared server)
- TMDB setup guide on Landing page (collapsible) and Settings page (collapsible) with step-by-step instructions and suggested form answers
- Auto-updater in Settings page with categorized error handling, manual download fallback, and GH_TOKEN support
- License key tied to machine ID (anti-sharing)
- Landing page version badge reads dynamically from package.json

## Current Version: 1.7.1

## Known Issues
- ~~P2: StatusBar PRO badge — Intermittent display due to Electron IPC timing.~~ **FIXED** (custom event + multi-signal approach)
- ~~P1: Settings auto-updater — Fails with cryptic GitHub error.~~ **FIXED** (categorized errors + manual download fallback)
- **P2: LicenseContext `isPro`** — React context value timing issues in Electron. Downstream features use localStorage/electron-store direct reads as workaround.

## Backlog (Prioritized)
- **P2:** Watch party feature
- **P2:** Mobile companion app
- **P2:** Auto-fetch movie trailers
- **P2:** Parental controls and multi-user profiles

## Key Architecture Decisions
- **Free tier enforcement:** Uses `localStorage.getItem('obsidian_cinema_is_pro') === 'false'` check. Only restricts users who explicitly clicked "Continue with Free" on the activation page. Pro users and existing users are never blocked.
- **TMDB key:** Stored entirely in localStorage per-user. No server involvement.
- **Pro status for StatusBar:** Attempted via useLicense context, electron-store direct read, localStorage polling — all failed. Needs Electron-environment debugging.

## 3rd Party Integrations
- OpenAI GPT-4o (Emergent LLM Key)
- TMDB (User API Key, stored locally per-user)
- Stripe Payments (User API Key, official SDK)
- SendGrid: REMOVED (manual email templates via Admin Panel)

## Credentials
- Test User: `billrules@gmail.com`
- Pro License Key: `OBSIDIAN-D9FE-BC22-4AE3-ACAA`

## Metadata Engine & Performance Overhaul (June 2026, released in v1.6.6)
- New `frontend/src/lib/tmdbMatcher.js`: smart filename parser (strips 1080p/BluRay/x264 etc., picks the correct year e.g. "2001 A Space Odyssey (1968)", reads IMDb ids `tt1234567`), multi-strategy TMDB search (year-filtered, unfiltered, subtitle/article variants), fuzzy scoring (title similarity + year + popularity), confidence threshold, IMDb-id direct lookup.
- One TMDB request per movie gets everything (append_to_response=credits,release_dates,external_ids): director, writers, runtime, tagline, US certification, IMDb id, franchise, studios, top 10 cast.
- Low-confidence matches flagged `needs_review` → "CHECK" badge on card, "Check Matches (N)" toolbar filter, modal panel with "Yes, correct" / "Pick the right one". Picking a TMDB search result now re-matches fully (sets tmdb_id + all details).
- "Enrich Details (N)" button: backfills new fields for already-matched movies (tmdb_id but no metadata_updated_at).
- Titles/years only auto-cleaned if user never edited them (equal to old scanner output).
- Performance: concurrent rate-limited fetching (6–8 parallel, ≤35 req/s, 429 retry) replacing 250ms sequential loop; batched state updates every 1.5s; debounced library save (600ms) + `oc-library-updated` event; sidebar/free-badge no longer re-parse entire library every 5s (event-driven + 60s fallback); memoized filtering/genre/dir counts, deferred search, memoized MovieCard, w342 grid thumbnails; search also matches year/director.
- Verified in preview with simulated Electron + mocked TMDB. Needs real desktop build test.

## Admin fixes (June 2026)
- Usage tab: new "User" column (name + email) resolved server-side from license_key or license activated_machine_id; free desktop users show "Anonymous (free)" (they never sign in).
- Revoke/Reactivate/Reset-machine use matched_count (no false 404 on repeat). Active badge is green.
- Revoke/Delete verified working in preview (iteration_18). Live-site "no dialog" report sent to deployer debug; likely stale production build.
- Login no longer wipes other sessions (only expired ones pruned) — fixes production admin 401 on Revoke/Delete when logged in on multiple tabs/domains/desktop. Admin UI shows clear "login expired" toast on 401.
- Gift "Draft Email in Gmail": composes FROM obsidiancinemaplus@gmail.com account (/mail/u/obsidiancinemaplus@gmail.com/), TO obsidiancinemaplus@gmail.com (owner edits then forwards to recipient); body begins with "Recipient: <email>".

## Professional themes (June 2026)
- 10 muted themes in a new "Professional" group (ids muted-*): Graphite, Silver, Slate, Navy, Steel Blue, Sage, Olive, Taupe, Burgundy, Plum. Total 31 themes (About + marketing updated).
- Hardcoded crimson glows in App.css/index.css now follow the selected theme (hsl(var(--primary) / a)).
- Fixed: Disco/Ice Cream no longer duplicated as Solid circles in the status-bar theme picker.

## Library file storage (June 2026, needs desktop build)
- Fix for "Could not save library — storage is full" (23k movies exceeded ~10MB localStorage quota). src/lib/libraryStore.js (first import in index.js) redirects localStorage key obsidian_cinema_local_movies to userData/library.json via preload libraryReadSync/libraryWriteSync/libraryWrite. One-time migration from localStorage then legacy key removed. Atomic writes with per-write temp file + generation counter (stale async writes skipped). Toast if disk write fails.
- LocalLibraryPage flushes pending debounced save on navigation and synchronously on window close. Escape closes the movie modal.
- Tested iteration_20 (simulated Electron, 6/6 pass).

## Multi-part titles (June 2026, needs desktop build)
- src/lib/multiPart.js + components/MultiPartDialogs.jsx. Card gets parts:[{file_path,file_name}]; extra cards folded in, so it counts as ONE movie (stats, 500 limit).
- Auto-suggest (same folder + same base name + Part/Pt/CD/Disc/DVD/Episode/Ep/E01/S01E01/"N of M"; skipped if parts have different years) via toolbar "Multi-Part (N)"; "Not multi-part" dismissals persisted (obsidian_cinema_multipart_dismissed). Manual merge via Layers button in movie modal (search + tick). Split back anytime.
- Play on multi-part card opens part picker; modal lists parts with play buttons. Rescan/add/relink aware of part paths; deleting part 1 promotes next part (card kept).
- Tested iteration_21 (8/8) + self-test of Escape/rescan fixes.

## TV series metadata (June 2026, needs desktop build)
- tmdbMatcher: findBestMatch opts {preferTv (multi-part cards), tvOnly}; TV fallback when movie match weak (<0.8) or none; fetchTvDetails (/tv/{id} + credits,content_ratings,external_ids) mapped to same fields + media_type "tv", season_count, episode_count; creators shown as "Created by"; networks as studios.
- multiPart.attachEpisodes: Part N -> S1EN, SxxEyy direct; parts get episode {name, overview, still, runtime, air_date}.
- Modal: TV SERIES badge, episode names/stills in parts list, "Get/Refresh series & episode info" button. Poster search returns movie + "(Series)" results (TV first for multi-part). Enrich uses /tv for tv cards.
- Tested iteration_22 (7/7) + 3 low fixes.
- Double/multi episodes (S07E12E13, S07E12-E13, S07E12-13, s07e12.e13, S07E12E13E14) detected; label S07E12-E13; attachEpisodes maps range (names joined " / ", runtimes summed). Range capped at 10 eps to avoid "-720" false ranges. Tested iteration_23.
- Whole-show grouping: files in Season N / Series N / S01 / Specials folders + Extras/Featurettes/Bonus/Trailers/Deleted Scenes folders grouped by show folder (incl. already-merged cards) into one card; title/year from folder name. Movie + Extras (folder name must match movie) also suggested. Leading-number episodes ("03 - Title") inside season folders. PartsList collapsible sections Season 1..N, Specials (after seasons), Extras; first open. attachEpisodes uses folder season, skips extras. Tested iteration_24 (100%) + low fixes self-tested.
- TV Shows quick filter (qf=tv-shows, isSeries: media_type tv / Season folders / SxxEyy) in sidebar + collapsed sidebar.
- Directory pills replaced by All + 4 colored dropdowns (components/DirectoryDropdowns.jsx): Movies (sky), TV Shows (emerald), Documentaries (amber), Animations (fuchsia); each lists "All <type>" + its folders. User sets folder type in Manage Directories (select per row), stored in obsidian_cinema_dir_categories; kept on rename, removed on delete. inDir() helper fixes D:\\TV vs D:\\TVShows prefix leak; rename also moves multi-part part paths. Tested iteration_25/26.
- Stats: TypeStats (components/TypeStats.jsx) — 4 colored cards (Movies/TV/Docs/Anim by folder type, longest matching folder; cards outside folders = Movies): titles, hours (real runtimes; estimates 88 min/movie, 45 min/episode, "≈" when estimated), days, files, episodes, % real runtimes. Marathon Mode now uses same real-runtime total. inDir moved to DirectoryDropdowns.jsx. Tested iteration_27 + self-check.
- Background auto-fill (runtime backfill): on Library page, ~10s after idle, batches of 200 matched-but-unenriched cards fetched 2 at a time (fetchDetailsForMovie), flushed every 3s; chip auto-enrich-toggle ("Auto-filling X/Y" / "Auto-fill on" / "Auto-fill paused"), persisted obsidian_cinema_auto_enrich. Failed ids not retried in-session; manual Enrich stops bg run. Tested iteration_28 + pause/resume fix self-tested.
- Auto-match new files: Update Library / Browse / Add Individual Movies queue new card ids (persisted obsidian_cinema_auto_match_queue); effect runs fetchAllPosters(Set ids) for just those (gated by Auto-fill chip, needs key, waits for library load). Chip always visible with key + non-empty library. Tested iteration_29/30 (100%).
- Extras at any depth (Show\\Extras\\Sub\\file, Show\\Season 1\\Extras\\file, "Season 1 Extras") = Extras section of the show; extras never form own groups (EXTRAS_DIR anchored per segment; a show named "Extras" detected when file names start with the folder name — known gap: "Extras" show with "01 - Pilot" style names).
- Auto multi-part check: after Update Library/Browse/Add, groups containing new files pop up automatically ("New files belong with existing titles"). Show-folder files are not auto-matched as movies; lone show-folder files with no group are matched as TV; new show groups auto-run series lookup after merge; existing tv/multi-part card stays primary on merge; episode search strips SxxEyy; attachEpisodes keeps old episode info on failed season fetch. Movie+Extras shows "Feature" section, no series button. Tested iteration_31/32 + self-test.

## v1.7.0 (June 2026)
- Version bumped to 1.7.0 everywhere (package.json, AdminPage update email, marketing_materials.md).
- Update pop-up on launch (UpdatePrompt.jsx): checks ~5s after start; lists features of the newer version from GET /api/changelog (CHANGELOG list in backend/server.py), falls back to GitHub release notes. Download / Restart & update in the dialog. "Later" hides it for the session.
- One-time "What's new in vX" dialog after each update (WhatsNewDialog.jsx, localStorage obsidian_cinema_last_seen_version).
- RELEASE CHECKLIST: add a new entry at the top of CHANGELOG in backend/server.py and deploy the backend BEFORE publishing each new GitHub release.
- Limitation: versions <=1.6.9 have no auto-check; those users must be reached via the update email or Settings → Check for Updates.
- Tested: iteration_33 (all passing after fixes).
- (v1.7.0, same build) In TV Shows / Documentaries / Animations directories: year folders (2019, (2019)) act as seasons ("Season 2019"); everything under a first-level show folder merges into one show card even with no season structure. Library dir that directly holds Season/year folders is treated as the show itself. Docs/Anim folders of separate films with different years stay separate; Movies dirs untouched. Logic: multiPart.js setShowRoots/rootShow/partFolder; roots set in LocalLibraryPage + Layout. Tested iteration_34 + re-run after fixes (all pass).
- (v1.7.0, same build) FIX: Extras/new episodes merged into an existing show card were dropped again by a background metadata update holding a stale parts list (they reappeared as separate cards). applyCardUpdate (multiPart.js) now keeps the card's current parts on every metadata update. Changing a folder's type to TV/Docs/Animations immediately opens the merge dialog ("Shows found in this folder"). The grouping works for any folder layout (drive root, nested root, root = show folder, UNC/POSIX paths). Tested iteration_35 + re-runs (all pass).
- (v1.7.0, same build) Import type picker: Browse Local Drives requires choosing Movies/TV Shows/Documentaries/Animations before Scan (ImportTypePicker.jsx); Add Files asks the type first (ImportTypeDialog) and saves it for the files' folder. Files directly in a typed TV/Docs/Anim folder become one show named for the folder (e.g. Modern Marvels, 600 files). Docs/Anim loose files group only when they look like a series (numbered, named after the folder, or sharing a title start); separate films are matched as movies. Category badges count each card once. Tested iteration_36-37 + re-runs (all pass).
- (v1.7.0, same build) Manage Directories: 'Folders from Add Files' section lists folders typed via Add Files (not inside a scanned directory) with type dropdown, title count and Remove (removes only titles directly in that folder; files on disk untouched). Add Files no longer changes the type of scanned directories or folders inside them. Tested iteration_38 + re-run (all pass).
- (v1.7.0, same build) AKA titles: fetchMovieDetails adds alternative_titles -> movie.aka (English US/GB/CA/AU/IE/NZ aliases first, original title kept, max 6); shown as 'aka …' on cards (medium/large) and 'Also known as' in the detail window; searchable. Background auto-fill re-fetches older films without aka. Cast Insights now film-only (no TV/series, documentaries, concert films with mostly Himself credits; no Himself/Self credits or non-Acting department people). New Director Insights (lib/peopleStats.js, components/DirectorInsights.jsx): most films, top-rated (min 5), genre range, actor-director pairs. Tested iteration_39 (41/41) + re-run.
- (v1.7.0, same build) Filmographies: clicking an actor (Cast Insights), director or actor-director pair (Director Insights) opens FilmographyDialog on the Stats page listing their films (film-only rules, newest first, 'as character', rating); clicking a film opens it in the Library via ?open=<id>. Pair count = top-5 billed rule. Tested iteration_40 + re-run (all pass).
- (v1.7.0, same build) Genre de-dup: TMDB TV combo genres mapped to the first movie genre (Action & Adventure->Action, Sci-Fi & Fantasy->Science Fiction, War & Politics->War, Kids->Family) on fetch and on library/stats load (tmdbMatcher normalizeGenres). Filmography pop-up: 'Show all in Library' filters the grid via ?person=&role=[&director=] with a clearable chip; 'Well-known films not in your library' lists up to 8 TMDB films (search/person + movie_credits, most voted first, opens TMDB). Tested iteration_41 (all pass).
- 1.7.1 (June 2026): version bump; CHANGELOG 1.7.1 entry in backend/server.py; marketing + Admin email updated.
- 1.7.1: removed 'Favourite Actor-Director Pairs' list from Director Insights (3 lists remain, 3-column grid); marketing text updated.
- 1.7.1: Library detail window - cast members and 'Directed by' names are clickable and open the same FilmographyDialog as Stats (onLeave closes the detail when navigating). Tested iteration_42 + re-run (all pass).
- 1.7.1: TV Shows quick filter removed. Recently Added = newest first. Fix missing info (lib/fixMissing.js): button on No Rating/No Year/No Genre filters + background batches (auto-fill on, 25s, 100 titles, 30-day recheck via gap_checked_at). Order: TMDB refresh/match (never overwrites present fields; 0 rating = missing) -> Wikidata (SPARQL by P345/P4947/P4983, title search with year, label similarity; review scores IMDb > Metacritic > RT, latest) -> local (file/folder year, folder-type genre). Year mismatches (single files) persisted in localStorage obsidian_cinema_year_mismatches; YearMismatchDialog renames only the year via electron fs:renameFile (never overwrites/deletes). Rating 0 hidden on cards. Tested iteration_43 + re-run; real Wikidata verified (Heat 8.3, Matrix 8.7).
- 1.7.1: 'Add Individual Movies' toolbar button moved into a 'More' dropdown (more-actions-btn > add-files-btn 'Add individual files'). Tests updated.
- 1.7.1: Drag & drop onto the library (library-drop-zone): video files and the videos directly inside dropped folders (scanForVideos non-recursive); already-known paths skipped; type dialog then added like Add Files (pickIndividualFiles(type, paths)). electron will-navigate only allows the app's own page (dropped files can't open in the window). Rating source tag (RatingSourceTag.jsx): IMDb/MC/RT/WD on cards, 'IMDb via Wikidata' in details; rating_source cleared on TMDB fills and manual edits. Tested iteration_44 + re-run (all pass; re-drop of a known file now toasts instead of opening the dialog).
- 1.7.1 release prep: CHANGELOG 1.7.1 now lists 14 highlights incl. fix missing info, year rename, drag & drop, rating source tags; marketing updated.
- 1.7.1 performance pass: partFolder + parseFilename caches (23k cards grouping 95ms -> 27ms), shared parsed library (readLibrary/publishLibrary) for sidebar + Stats, save debounce 1200ms, lazy-loaded secondary pages (Suspense in App + around Layout Outlet), Mongo lookup indexes at startup. Tested iteration_45 (no regressions).
- 1.7.1: Year rename list: per-row 'Never rename' (paths in localStorage obsidian_cinema_year_rename_ignored, filtered from future runs, 'Allow again' reset); stale entries (title removed or path changed) auto-pruned once the library loads. Fix toast counts only non-ignored mismatches, singular wording. Tested iteration_46 (40/40).
- 1.7.1 BUGFIX: stale directors after Reset metadata / re-match. resetMetadata clears director+directors+aka+rating_source+media_type+season/episode counts+gap_checked_at; fetchTvDetails returns directors:[]/aka:[]; fetchMovieDetails returns season_count/episode_count null; filmDirectors() uses the director text as source of truth (repairs already-affected cards); applyManualMatch aborts with an error toast if TMDB details fail (no half-updated card). Tested iteration_47 + iteration_48 (all pass).

## 2026-06 — Move titles between categories
- Card 3-dot "Move to" menu (Movies / TV Shows / Documentaries / Animations, "Back to folder's type") + Select mode with bottom bar (select all shown, bulk Move to…).
- Stored as `category_override` on the card (persists across reload, rescan, merges); category filters, counts, Stats TypeStats and auto-fix use `cardCategory()` (DirectoryDropdowns.jsx).
- Library header now shows per-category breakdown ("4 Movies · 1 TV Show · 2 folders").
- Tested: iteration_49 (60/60), /app/tests/test_iter50_move_category.py.

## 2026-06 — Landing/pricing copy: "bring your own files"
- Reworded LandingPage.jsx, UpgradePage.jsx and index.html meta/JSON-LD so nothing implies Obsidian Cinema supplies movies; limits now "Organize up to 500 of your own files" / "No limit on library size". JSON-LD price fixed to $25 and free limit to 500. No separate notice banner (user choice). In-app text unchanged (user choice).

## 2026-06 — Landing FAQ + Before/After slider
- components/BeforeAfterSlider.jsx (drag/keyboard slider, generated Explorer vs poster-wall mockups, after hero) and components/LandingFaq.jsx (4 Qs: source of movies, requirements, privacy, NAS/external) before CTA; navbar FAQ link. Verified via screenshot.

## 2026-06 — Library toolbar redesign + visual effects
- LibraryHeader.jsx (title shine, animated count chips, Add Folder / Update Library / Tools), LibraryTools.jsx (grouped dropdown: attention items w/ badge, metadata tools, select/add files/PDF), sticky glass toolbar (search, type filters with sliding highlight, genre, sort, activity chips). Empty categories hidden.
- Card effects: staggered entrance, 3D tilt + glow + sheen (full), simple lift (lite). lib/effects.js: Auto (lite above 3000 titles, latched per visit) / Full / Lite; Settings > Library Visual Effects (EffectsSetting.jsx). Respects prefers-reduced-motion.
- Tested iteration_50 (199/199) + /app/tests/test_iter51_library_header.py re-run after polish (all pass).

## 2026-06 — Poster backdrop glow
- lib/posterColor.js (samples w92 poster on a tiny canvas, vivid-weighted average, lifted for dark UI, cached; title-hue fallback if image can't be read) + components/PosterBackdrop.jsx (fixed soft radial wash, colour animated via @property). Hover on any MovieCard tints; fades out 350ms after leaving. Always on (user choice), independent of effects level.

## 2026-06 — Details window tint
- Movie details card (movie-detail-card) gets poster colour via getPosterColor: top fade (::before) + tinted border/edge glow, pop-in animation; colour vars registered with @property inherits:true.
- Play button in details (detail-play-btn) keeps theme red with a pulsing poster-coloured halo (.oc-play-glow).

## 2026-06 — v1.7.2 release prep
- package.json 1.7.2; backend CHANGELOG 1.7.2 entry (toolbar + visual effects only, per user); Admin gift email intro + download line; marketing_materials.md (v1.7.2 bullets, '500 of your own files' wording throughout).

## 2026-06 — Add Folder fixes (customer report)
- electron.js getWindowsDrives: probes A–Z (wmic removed on new Windows 11 caused C:/D: fallback); listDirectory throws readable errors.
- LocalDirectoryBrowser: Step 1 type picker on top (highlighted until chosen, button reads 'Choose a type first'), typed path opens on Enter/Go (was never navigated), UNC paths + Up, 'Choose with Windows…' native picker, error vs empty states. Tested via simulated electronAPI.

## 2026-06 — v1.7.3 hotfix: Add folders + drop folders
- Tools > 'Add folders…' (multi-select native folder picker, recursive scan, saved as library folders with chosen type). Dropped folders now scanned recursively once and saved as library folders. addFolders() replaces handleMoviesFound internals (functional state updates).
- package.json 1.7.3, CHANGELOG 1.7.3 (Add Folder fixes + folders), gift email + marketing updated. Regression suite iter51 54/54 pass.
- Welcome guide (components/WelcomeGuide.jsx) replaces empty-library card: 3 steps, Add your first folder + Add several folders buttons, drag tip, network/admin tip. Added to 1.7.3 changelog.
- Update Library safety: new IPC fs:rescanFolder returns {videos, failed}; titles under unreadable folders (offline drive/NAS, access denied) are kept, warning toast lists them. Added to 1.7.3 changelog.
- Offline drive badge: IPC fs:checkRoots (2.5s probe per drive/UNC share); checked on open, every 60s, after Update Library; cards dim + 'Drive offline' badge, Play/VLC/parts blocked with toast, details Play shows 'Drive offline (E:\)'; 'back online' toast. lib/driveRoots.js rootOf(). In 1.7.3 changelog.
- Offline Drives filter: qf=offline; toolbar chip (offline-drives-chip) + sidebar qf-offline (via 'oc-offline-drives' event); grouped by drive view (offline-groups). In 1.7.3 changelog.
- Drive nicknames: localStorage obsidian_cinema_drive_names {root: name}; DriveNameEditor.jsx inline editor in offline group headings + Manage Directories 'Drives' section (status dot, counts); labels used in chip tooltip, badges, toasts, details Play. In 1.7.3 changelog.

## 2026-06 — User Guide PDF
- /app/scripts/build_user_guide.py (reportlab) -> /app/frontend/public/Obsidian-Cinema-User-Guide.pdf (19 pages, 16 chapters incl. troubleshooting, TOC + bookmarks). Screenshot placeholders 01-installer…08-stats; drop images in /app/docs/guide_screenshots/<id>.png and rerun script.
- Landing: nav 'User Guide' link, footer download link, FAQ 'Is there a user guide?'.
- In-app User Guide: Tools > User Guide + Settings About card button; IPC help:openGuide HEADs online PDF (4s), else copies bundled build/Obsidian-Cinema-User-Guide.pdf out of asar to temp and opens. lib/userGuide.js. In 1.7.3 changelog.
- Merged folder adding: Tools 'Add folders…' removed; Add Folder dialog has queue ('Add another folder', Windows picker multi-select), scans all targets, onMoviesFound(movies, dirs[], type). Help '?' links (HelpLink.jsx) open guide at page via lib/guidePages.json (generated by build_user_guide.py): Add Folder title/type step, Update Library, Tools Metadata, offline view, Manage Directories, Welcome guide, Settings TMDB + Library Management.
- Guide screenshots: scripts/guide_sample_library.py (real TMDB metadata -> docs/guide_sample_library.json, 32 titles) + scripts/guide_screenshots.py (run in screenshot tool: exec + await run(page)) -> docs/guide_screenshots/*.png; build_user_guide.py embeds as JPEG (aspect-safe), PDF 20 pages ~1.3MB; guidePages.json regenerated.
- Copyright-safe screenshots: scripts/guide_fictional_library.py (20 invented titles, 20 AI posters, invented people, no photos) now feeds guide_screenshots.py (daily quote hidden). Guide PDF rebuilt. Landing: components/ScreenshotGallery.jsx (6 real-app shots in /public/screens/*.jpg, scroll-snap, arrows, lightbox) after Features section.
- Scan issues: electron failed entries {path, code}; SYSTEM_DIRS skip list; ScanIssuesDialog.jsx (Show which toast action + 'N folders skipped' chip, reasons per error code, kept counts, Show in Explorer, Dismiss). Guide troubleshooting entry + 1.7.3 changelog.
- Always skip folder: localStorage obsidian_cinema_skipped_folders; passed to fs:rescanFolder(dir, skipList) (electron skips matching subfolders, case-insensitive); skipped paths kept from removal; Manage Directories 'Skipped folders' with Scan again.
- Enrich details stuck fix: tmdbGet meta.status; 404 retries other media type; both 404 -> details_unavailable=tmdb_id + needs_review (excluded from counts/bg auto-fill); toasts for gone/failed.
- Backdrop glow brighter (0.34/0.22 + left 0.30 wash); sidebar bg-background/60 + blur-2xl so glow shows behind it.

## 2026-06 — v1.7.4: Brighter poster glow
- Brighter poster backdrop glow + colour wash behind a translucent, blurred sidebar (PosterBackdrop.jsx, Layout.jsx).
- package.json 1.7.4; backend CHANGELOG 1.7.4 entry; gift email (AdminPage), marketing_materials.md and User Guide PDF (build_user_guide.py VERSION 1.7.4, glow text) updated.
- Desktop users get it only after a new desktop release is built from 1.7.4.
- Poster glow slider (1.7.4): EffectsSetting.jsx GlowSlider (0–100, step 5, default 50 'Soft'; 0 = Off); localStorage obsidian_cinema_glow; lib/effects.js getGlowPref/glowFactor (x1.5 at 100); PosterBackdrop sets --oc-k used in .oc-backdrop alphas. Changelog, guide PDF, marketing, gift email updated.
- Live glow preview (1.7.4): components/GlowPreview.jsx (made-up 'Neon Tide' gradient poster + wash scaled by slider). Settings: TMDB card no longer full width on web; EffectsSetting sits beside it (web), desktop keeps old position.
- Glow colour choice (1.7.4): localStorage obsidian_cinema_glow_color ('poster' default | 'accent'); getPosterColor returns accentRgb() (from --primary) when accent, so backdrop, details tint and Play glow all follow. GlowColorPicker in EffectsSetting; GlowPreview uses chosen colour. Changelog/guide/marketing updated.
- Glow presets (1.7.4): EffectsSetting GlowPresets — Cinema(50,poster) Neon(100,poster) Calm(25,accent) Off(0, keeps colour); highlighted only when slider+colour match. Changelog/guide/marketing updated.

## 2026-06 — v1.7.5: Poster pop-out
- Details window poster has an always-visible, gently pulsing corner button (poster-popout-btn, .oc-pop-btn) opening components/PosterLightbox.jsx (portal, role=dialog so detail Esc skips): original-size poster, title + year, prev/next arrows + ←/→ over current filteredMovies with posters, "N of M" counter; closes with X, Esc, click outside (details stays open).
- package.json 1.7.5; CHANGELOG 1.7.5; gift email, marketing, User Guide PDF (VERSION 1.7.5) updated.
- Slideshow (1.7.5): PosterLightbox play/pause (Space), SlideshowControls.jsx (4/6/10s, default 6, localStorage obsidian_cinema_slideshow_speed; shuffle keeps current first), controls fade after 2.5s idle while playing, preloads next poster.
- Settings layout (1.7.5): two stacked columns (items-start, no gaps): left TMDB, License, App Updates, Duplicate Detection; right Appearance, Visual Effects (web: TMDB | Effects). Library Management + About full width below.
- Lobby Mode (1.7.5): components/LobbyView.jsx — button in SlideshowControls enters requestFullscreen + starts slideshow; blurred dimmed poster backdrop, Ken Burns zoom (speed+1s), "Now Showing" banner (title, year, rating); Esc/X/fullscreen exit stops slideshow and returns to enlarged view. CSS .oc-lobby*. Changelog/guide/marketing/gift email updated.
- Fix: Library Visual Effects card removed from web Settings (desktop-only now); web shows TMDB card at half width.
- Lobby playlists (1.7.5): components/LobbyPicker.jsx (Current view / All / Favourites / each collection / each genre, unique posters, shuffle, speed) opened from sidebar "Lobby Mode" (/?lobby=1, nav-lobby-mode) or the enlarged-poster Lobby button (adds Current view). Start → PosterLightbox autoLobby (fullscreen; Esc closes fully). Speeds now 6/10/15, default 10 (SlideshowControls SPEEDS/getSlideshowSpeed). Docs/changelog/email updated.

## 2026-12 — Auto-update fix (1.7.5 rebuild)
- ROOT CAUSE: GitHub releases v1.7.0–1.7.5 only had latest.yml + .zip; latest.yml points to Obsidian-Cinema-Setup-X.exe which was never uploaded → in-app "Download update" 404'd and spun forever.
- Fix: build-windows.yml now uploads *.exe + *.exe.blockmap (softprops v2, overwrites); package.json nsis.artifactName "Obsidian-Cinema-Setup-${version}.${ext}" so names match latest.yml.
- UpdatePrompt: download errors now show a message + "Open download page" (github releases/latest).
- User must Save to GitHub to rebuild v1.7.5; then all 1.7.0+ users can auto-update.
- Background updates (1.7.5): electron autoDownload=true, autoInstallOnAppQuit=true; UpdatePrompt rewritten — silent download, bottom-right "vX is ready · Restart to update / What's new" notice (update-ready-notice), error dialog with Open download page. Changelog + guide updated.
- Email blast: DECLINED — managed email is transactional-only (no bulk announcements to user lists).
- News banners (1.7.5): db.news_banners; admin CRUD /api/admin/banners (+PUT/DELETE /{id}); public POST /api/banners/active {machine_id, version, is_pro, license_key} → targeting all/pro/free/older(version)/emails(licence email), schedule window (UTC ISO), active flag. Frontend: BannerStrip.jsx (4 tones, gradient/shine), NewsBanner.jsx in Layout (desktop only, refresh 3h, dismissed ids in localStorage), Admin tab "Banners" (components/admin/BannersAdmin.jsx) with live preview. Tests: backend/tests/test_news_banners.py, iteration_51.
- Banner stats: POST /api/banners/{id}/event {machine_id, event: seen|clicked|closed} upserts unique per computer into db.banner_events; GET /admin/banners adds stats {seen, clicked, closed}; Admin rows show counts + click/close %. NewsBanner sends seen once (localStorage obsidian_cinema_banner_events_sent), clicked on button, closed on X. Delete removes events.
- Free-tier gap fix (1.7.5): rescanAllDirectories, restoreMovie, restoreAllMovies now cap at FREE_TIER_MOVIE_LIMIT (500) for free users (over-limit users keep library, can't add). Admin Usage shows red 'Over limit' badge for free installs >500.

## 2026-12 — v1.7.6
- Version bump so earlier-1.7.5 installs auto-update; short 1.7.6 changelog entry (1.7.5 notes kept).
- Over-limit Free (>500, not Pro): openLobby() blocks Lobby picker (sidebar + lightbox) with toast; autoEnrichOn guards all 3 background auto-fetch effects; StatsPage shows InsightsLocked instead of Cast/Director Insights (components/InsightsLocked.jsx). Over-limit banner text updated.
- Upgrade offer: UPGRADE_OFFERS={"UPGRADE20":20}; GET /api/offers/{code}; CheckoutRequest.offer_code → final_price min(referral, offer), metadata.offer_code. UpgradePage reads ?offer=, stored in localStorage obsidian_cinema_pending_offer (survives sign-in; AuthCallback redirects to /upgrade when pending), shows 20% badge + strike price. Admin Banners: "Use 20%-off Pro offer template" (target free, link {origin}/upgrade?offer=UPGRADE20).
- Test free user: session test_free_session_token (user_free_test, free.tester@example.com) via memory/seed_free_user.py.
- Offer end date: db.offers {code, percent, ends_at, active} (defaults from UPGRADE_OFFERS); admin GET /api/admin/offers, PUT /api/admin/offers/{code}; /offers/{code} returns ended:true after end; checkout ignores ended offers; /banners/active drops banners whose button_url ?offer= has ended and adds offer_ends_at. UI: Admin Banners tab OffersCard (percent, end, on/off, live status), countdown chip in BannerStrip (hooks/useCountdown.js), upgrade page countdown + 'This offer has ended'.
- Last-chance banner: /banners/active switches offer banners to tone=warning + 'Last day! ' title prefix + last_day=true in the final 24h before offer ends_at (server-side, works on 1.7.5+; same id so closed banners stay closed).

## 2026-12 — v1.7.7: Punctuation-tolerant search
- tmdbMatcher.punctuationVariants(title) (apostrophe removed/space, dash space/joined, & <-> and, plain-words) + searchWithVariants(title, run). findBestMatch appends variants after normal searches (only run when no good match). Poster/match search box and Quick fetch button in LocalLibraryPage use searchWithVariants; Wikidata title fallback (fixMissing.js) retries variants. Version 1.7.7, changelog/guide/marketing/gift email updated.
- Retry unmatched (1.7.7): Tools menu item retry-unmatched-btn (count = titles without tmdb_id, only with TMDB key) runs runFixMissing on them (TMDB findBestMatch w/ punctuation variants + Wikidata); result toast 'Matched N more · M still unmatched'.
- Auto library updates (1.7.7): electron fs:watchFolders (fs.watch recursive, video ext filter, 4s debounce → 'library:changed'); preload watchFolders/onLibraryChanged. LocalLibraryPage: rescanAllDirectories({quiet}) (rescanningRef guard; quiet = toast only on changes; quiet scans treat folders returning 0 files as unreadable → never removes), start-up quiet scan once per session (module autoScanState), live watcher. Pref lib/autoUpdateLibrary.js (obsidian_cinema_auto_update_library, default on), switch components/AutoUpdateLibrarySetting.jsx in Settings › Library Management. One-time tip toast after first Add Folder (obsidian_cinema_folder_tip_shown). WelcomeGuide tips (auto-update + naming). Admin banner template 'files appear automatically'. Sidebar quick filter No Match (qf=no-match, !tmdb_id). Guide/changelog/marketing updated.
- Just added shelf (1.7.7): components/JustAddedShelf.jsx (24 newest by added_at from filteredMovies, only plain All view; DVD/Blu-ray spines (Blu-ray if 1080p/2160p/4k/bluray/remux in file name), hover slides cover out, click opens detail, foldable localStorage obsidian_cinema_just_added_folded); CSS .oc-shelf/.oc-case*. Update recheck: UpdatePrompt setInterval 6h checkForUpdates unless downloading/downloaded.
- Just added display modes (1.7.7): getShelfMode/setShelfMode (obsidian_cinema_just_added_mode: shelf default | drawer | off). JustAddedDrawer: right-edge tab (stack icon, vertical label, pulsing new-dot via obsidian_cinema_just_added_seen), slide-in glass drawer with lying DVD/Blu-ray cases (hover expands + cover), Esc/scrim/X close, pin-to-shelf button; inline shelf has 'Move to side drawer'. ShelfModePicker in EffectsSetting. Fixed watcher cleanup robustness (typeof off === 'function').
- Shelf picker (1.7.7): JustAddedShelf usePicker — 'Pick something for me' (just-added-pick-btn) runs a decelerating highlight (oc-case-lit) then slides winner out (oc-case-picked) and opens detail after 1.1s; prefers titles with 0 plays (hasBeenPlayed via obsidian_cinema_activity plays).
- Promotion (1.7.7): promo screenshots /frontend/public/promo/{shelf,auto-update}.jpg (fictional library via guide_screenshots harness). Landing: components/LandingNewFeatures.jsx section (#whats-new) before Features. What's New: CHANGELOG entries may include "spotlight" [{title,text,image}] → WhatsNewSpotlight.jsx (images from REACT_APP_BACKEND_URL). Admin banner templates: "library updates itself" + "Just added shelf" (target older than 1.7.7, button to GitHub releases/latest).

## Backlog
- P1 (next release, user asked to wait): full-library Spine View as a view option (whole library as DVD/Blu-ray spines).
- P1: Watched ticks, Resume next episode, Watched hours stat; Pick from any filter; Offer redemption count.

## v1.7.8 — Match Helper & Custom Entries (2026-12)
- Tools › Match Helper (also "Open Match Helper" chip on No Match / Custom Entries filters): one-by-one cards + table of all no-match titles
- Per-title reasons + tips (no year, TV episode, joined words, long name, accents, multi-part, website name, unknown)
- Smarter candidate search (no AI): many spellings, folder name, roman numerals, dropped trailing words, with/without year, movie + TV; pick list with Very likely / Possible / Long shot
- Custom entries: upload poster (copied to userData/posters via `poster:save` IPC) or auto-made canvas poster; title/year/genres/cast/runtime/synopsis; `custom_entry: true` excluded from No Match, Retry unmatched and background auto-fix; new Custom Entries sidebar filter
- Files: lib/matchHelper.js, components/match/*, LocalLibraryPage (applyMatchTo, saveCustomEntry), LibraryTools, Layout, fixMissing, electron.js, preload.js; changelog 1.7.8, user guide, package.json 1.7.8
- Tested: iteration_52 (71/71)
- Backlog: full-library spine view (next release), "move custom entry back to No Match" (not chosen)
- Admin › Banners: "Match Helper" template (New version style, targets versions older than 1.7.8, Get 1.7.8 → GitHub latest release) — verified via screenshot
- Library: Load More button replaced by automatic loading on scroll (IntersectionObserver sentinel, 100 per step) — verified 100→200→300→350
- Quick Filter reminder: glowing amber chip in library toolbar ("No Rating filter on · 14 ×", "Searching only X" when searching), click clears filter; pulsing yellow dot beside active sidebar quick filter (FilterReminder.jsx, Layout qfBtn) — verified via screenshot script
- Empty result hint: when search returns 0 inside a Quick Filter but matches exist elsewhere, OutsideFilterHint shows "Found N titles outside this filter — show them?" (clears filter, keeps search) — verified
- Library header: removed category count chips (duplicated in toolbar); folder count now inline beside "Local Library" title (LibraryHeader.jsx)
- Add Folder button removed from library header; now Tools › "Add to library" group (Add folder…, Add files…) at top of menu; LocalDirectoryBrowser openSignal prop; first-run "Add your first folder" button kept
- Toolbar gear removed; header row now: [Manage Folders] [Update Library ?] [Tools] (manage-dirs-btn in LocalLibraryPage header actions); dialog renamed "Manage Folders"
- Library search bar doubled (26rem, 32rem on 2xl; grows on focus), placeholder "Search titles, actors or years"
- Library toolbar: All/type dropdowns moved to their own second row (library-type-row, basis-full order-last); search flexes (14rem min → 26/32rem max) so row 1 stays on one line
- Genre + Sort dropdowns moved from sticky toolbar into header actions row after Tools (h-9 outline pills)
- Sticky header: title row (Manage Folders/Update/Tools/Genre/Sort) + library bar wrapped in one sticky blurred container (library-sticky-header); toolbar no longer sticky on its own
- Compact on scroll: sticky header folds to one slim row after 160px scroll (back at <60px): title + type row hidden, Manage/Update/Tools icon-only, search+pills left, actions right (compactBar state, .oc-compact CSS). 171px → 59px at 1920
- Active type badge: in compact slim row, colour-coded chip shows selected type or folder (active-type-badge), click clears
- Genre badge: violet chip (active-genre-badge) in compact slim row when a genre is picked; click clears genre only
- Clear All Filters pill (clear-all-filters-btn): shows when ≥2 of quick filter/type-folder/genre/search/collection/person active; resets all + URL params
- Resizable sidebar: drag handle on right edge (sidebar-resize-handle), 200–400px, default 256, double-click resets, saved in localStorage obsidian_cinema_sidebar_width (UI pref only); main margin + StatusBar follow
- Poster editor: new "Auto-make" tab (AutoPosterMaker.jsx) with preview, New colours shuffle (makeAutoPoster shift), Use this poster → storePoster + updateMoviePoster
- Auto-poster styles: Classic/Neon/Minimal/Retro (POSTER_STYLES + DRAW in matchHelper.js), style pills in AutoPosterMaker, last style remembered (obsidian_cinema_auto_poster_style)
- Fix: poster editor tabs (Search TMDB / Image URL / Local File / Auto-make) now a 2×2 grid so Auto-make no longer runs off the panel
- Tools menu slimmed (iteration_53, 49/50 pass): "Fill in missing info" (posters→details→gaps, fillMissingAll w/ moviesRef + settle between steps), Retry all automatically moved into Match Helper (match-retry-all-btn), User Guide moved to sidebar (nav-user-guide), hints show only on highlight + title tooltip; "All info filled in" when nothing missing
- RELEASE FLOW CHANGED (user choice): Save to GitHub now builds a PRIVATE DRAFT release (softprops draft:true). Owner downloads installer from GitHub Releases draft, tests, then clicks "Publish release" to ship. Workflow replaces an older draft of the same version, and skips (warning) if that version is already published — bump package.json version for new changes. /releases/latest + electron-updater ignore drafts.
- v1.7.8 was already PUBLISHED (Dec 8 19:11 UTC build: Match Helper + scroll loading). Everything after (filter reminder, header/toolbar layout, sticky/compact bar, badges, clear all, sidebar resize, auto-make posters + styles, slim Tools menu, draft release flow) bumped to v1.7.9
- STANDING RULE (user): all new features/updates go into 1.7.9 (unpublished draft) until user says "release day". Do not bump version. Release-day order: final Save to GitHub → Emergent publish → GitHub Publish release → enable banner in LIVE admin.
- 1.7.9: Details window flip-in (FlipIn.jsx, WAAPI): poster lifts from clicked card, rotates 180°, lands as detail card; poster back face; reduced-motion skips; cancel on cleanup (StrictMode)
- 1.7.9: Flip on close (FlipIn forwardRef flipOut, closeDetail waits ~0.5s, guarded) + Card flip on/off switch in Visual Effects (obsidian_cinema_card_flip, default on)
- 1.7.9: Card flip settings → mode Both/Opening/Closing/Off (obsidian_cinema_card_flip) + speed Quick 0.6×/Normal/Slow 1.6× (obsidian_cinema_card_flip_speed); old on/off switch replaced
- 1.7.9: renamed "Just added" → "New Arrivals" (shelf, drawer tab, settings, landing, banner template, guide); shelf button "Move Shelf to Side Drawer". Flip smoothness pass: 2-keyframe transforms (translate3d/scale/rotateY), smooth eases, overlay fade, pause glow/blur/transitions during flip (.oc-flipping)
- 1.7.9: "Yes, correct" on uncertain match now confirms + closes details window (with flip-out)
- 1.7.9: after "Yes, correct", toast shows "N uncertain matches left" + "Next uncertain →" action (waits for flip-out); final one says none left
- 1.7.9: Match Helper custom entry poster now has style pills + New colours (shared useAutoPoster/PosterStyleControls in AutoPosterMaker.jsx; same remembered style)
- 1.7.9: auto-poster tagline (≤40 chars) in poster editor + Match Helper custom entry; placed per style below title (retro: under the sun, above title)
- 1.7.9: "Video still" poster look (lib/videoStill.js grabStill via hidden <video> + canvas, 10–85% random, skips dark/bright frames, graded full-bleed poster w/ title/year/tagline; Try another still; error for unreadable formats e.g. AVI). Available in poster editor + Match Helper custom entry (desktop only, needs file_path)
- 1.7.9: Pick From Strip — Video still look now shows 6 stills across the video (grabStrip, one reused <video>, thumbnails fill in progressively); click to choose, "New set of stills" for six more. Changelog + User Guide updated.
- 1.7.9: Manage Folders reopens automatically after rename/remove (confirm or cancel) via backToDirManager ref in LocalLibraryPage.
- 1.7.9: Bulk folder remove in Manage Folders (checkbox per folder, bulk bar w/ Tick all/Clear/Remove N, confirm lists paths; removeDirectory accepts array).
- 1.7.9: Compact detail card — extras+genres moved into header beside poster, Genres label folded to icon, file path row w/ inline copy/open folder, AI header folded into button, bottom 3 button rows → Play+Merge row + slim Reset/Remove row (Close button dropped; X/Esc/click-outside remain). copyPath now handles clipboard failure.
- 1.7.9: Cast strip = one slim horizontally scrolling line (wheel→sideways, non-passive listener); poster tools = always-visible slim bar (poster-tools-bar) with pill tabs, panel opens on pick, re-click/chevron folds.
- 1.7.9: Collections chips + "AI picks: more like this" inline (CollectionAssigner children slot, icon header); SynopsisText component w/ overflow-detected more/less; Play h-8 compact, same row as Merge/Reset/Remove (short labels, full text in tooltips).
- 1.7.9: Card density setting (obsidian_cinema_card_density compact|comfortable, useCardDensity hook w/ oc-density event). Settings › Visual Effects pills + on-card Maximize2/Minimize2 toggle. Comfortable: max-w-2xl, p-7, w-36 poster, text-2xl title, 6-line synopsis, h-10 Play, bigger cast avatars (.oc-comfy CSS).
- 1.7.9: Settings consolidated — top grid stretches (left col flex, Duplicate card fills), Poster Size pills inline, Effects: mode pills+hint one row, glow colour inline, Shelf+Card size side by side; Library Mgmt xl:grid-cols-3 with Relink/Backup full-width at end, smaller danger buttons; About: Contact Us merged into User Guide row, feature list in <details>. Page height 2547→1920px @1920w.
- 1.7.9 perf: hover glow moved out of LocalLibraryPage state (PosterBackdrop setBackdropRgb pub/sub → no page re-render per hover); per-card backdrop-blur removed; sticky head blur-xl→md + nested toolbar blur removed; favGlow box-shadow anim → ::after opacity (.oc-fav-glow); transition-all → transition / transition-[width] across pages/components; publishLibrary reuses serialized string.
- 1.7.9: Lobby Mode random transitions (LobbyView two-layer scenes; 8 tx: fade/dissolve/wipe-left/right/up/iris/zoom-through/blinds; 5 motions: zoom-in/out, pan-left/right, drift-up; no repeats back-to-back; obsidian_cinema_lobby_fx random|fade picked in LobbyPicker; reduced-motion → fade/still). PerformanceCheck card in Settings (parse/search/sort median timings + rAF fps/jank, tips).
- 1.7.9: Lobby Coming Soon cards (recentlyAdded 7d via added_at, every 4th tick in PosterLightbox lobby, skips if same as current/next, marquee .oc-coming-soon, toggle obsidian_cinema_lobby_coming_soon in LobbyPicker w/ count).
- 1.7.9 fix: FlipIn + LobbyView no longer gated by prefers-reduced-motion (Windows Animation effects off made flip silently do nothing); in-app settings govern.
- 1.7.9: Cast slim strip reverted (too thin to grab) → original photo tiles in auto-fill grid that wraps (no horizontal scroll).
- 1.7.9: Card opening style (obsidian_cinema_card_open_style flip|zoom|slide; FlipIn frames per style, pace factors; pills in FlipSettings). Cast first 10 + "+N more"/"Show less" (CastRow keyed by movie id).
- 1.7.9: Lobby scenes now opaque (bg-black) so wipes/iris/blinds visibly sweep over the previous poster; verified random tx under reduced-motion.
- 1.7.9: Lobby effect picker (obsidian_cinema_lobby_tx_set / _mv_set arrays, default all; FxRow chips in LobbyPicker shown when Random; empty tx→fade, empty mv→still).
- 1.7.9: Startup/auto library update — electron scanForVideos now async (fs.promises.readdir, 4 parallel workers) instead of recursive readdirSync that blocked the main process; LibraryUpdateNotice pill (bottom-center) shows "Updating your library · folder X of Y" (+ "expect a brief slowdown" ≥1500 titles) then "Library updated · summary" for 3.5s.
- 1.7.9: Quiet start (obsidian_cinema_auto_update_quiet_start; startupScanDelay 60s vs 3s; switch under Auto-update setting). Start-up scan timer reschedules if cleared before firing (was silently skipped).
- 1.7.9: Check While Idle — runWhenIdle (pointerdown/keydown/wheel/touchstart, 4s quiet, 2-min cap) gates the start-up scan after startupScanDelay (0 / 60s quiet start).
- 1.7.9: LobbyClock (top-left, minute-aligned tick, locale time + weekday/date).
- 1.7.9: Lobby bg pop fix — bg uses w185 thumb (cheap blur), both images decoded (img.decode, 2.5s cap) before a scene starts, caption follows on-screen scene, lightbox preloads w185 too.
- 1.7.9: Genre Manager (Tools › Manage genres; lib/genreStore.js custom genres + rules {renames, removed} enforced via effect on movies so TMDB refreshes keep user changes; per-title picker uses allGenreNames; bulk add with search/tick).
- 1.7.9: Genre colours (obsidian_cinema_genre_colors, palette dot in GenreManager, chips/filter dots/active badge via chipStyle; rename moves, remove deletes). Single-title genre lock (genres_locked array set on manual edit, enforced in enforceGenreRules, "Kept" button unlocks, reset metadata clears).
- 1.7.9: GenreDots on MovieCard (next to year; beside title in small grid), coloured genres only, max 4, hover tooltip; genreColors passed as prop (memo-safe).
- 1.7.9: defaultGenreColor (TMDB genres evenly spaced hues, custom genres hashed) so dots/chips/filter dots show without setup; manager "x" resets to built-in.
- 1.7.9: Folder watch now sends changed root dirs (6s quiet debounce, 60s max during long copies); rescanAllDirectories({only}) scans only those (removals limited to scanned roots); changes during a running scan queue into pendingScanRef and run once after. Previously every watch event → full rescan of all dirs (4s debounce) + sync main-process scan → PC near-halt on 46 dirs.
- 1.7.9: Toaster expand/visibleToasts 4/duration 3500/offset 44/closeButton; LibraryUpdateNotice moved inline in toolbar after search (compact pill); duplicate "Library updated" success/info toasts removed (pill shows summary).
- 1.7.9: User Guide reorganised (20 chapters): new chapters Posters, Genres, Lobby Mode, Fixing matches; details card, Manage Folders, auto-update behaviour, settings table, messages, troubleshooting updated; guidePages.json keys added (posters/genres/lobby/matching).
- 1.7.9: What's New tour — 9-slide bundled slideshow (lib/tourSlides.js, components/WhatsNewTour.jsx) shown once to users upgrading into a version that has slides (replaces changelog dialog for that version, works offline); arrows/dots/keyboard, Open User Guide on last slide; replay via Settings → About "What's New tour".
- 1.7.9 fix: Custom entry dialog now keeps a poster the user already set on the movie card (previously replaced with auto-poster when converting a no-match title).
- 1.7.9: "Mark as custom entry" button on movie card (only for No Match titles) — one click keeps current details (Undo in toast); opens Custom entry form if no poster. Guide updated.
- 1.7.9: Smart Search (offline, no AI) — "Smart" toggle + (i) hover explainer in search bar (components/SmartSearchToggle.jsx); lib/smartSearch.js concept/synonym matching over keywords/title/tagline/overview/genres, ranked; lib/storyTags.js background TMDB keyword fetch (~3/s, pauses during scans, 15s start delay); new matches include keywords via append_to_response. Guide updated.
- 1.7.9 fix: Smart Search (i) explainer now renders in a portal (z-200) so the category/type row no longer covers it.
- 1.7.9: Pop pack — CountUp (components/CountUp.jsx, in-view, decimals) on Stats/FunStats/TypeStats; charts draw in on scroll with rainbow/rating-ramp/gradient bars; poster tilt+light glare in both Full and Lite modes; instant press feedback (:active scale) for card-open responsiveness; breathing poster-colour aura behind details window; On This Day banner (components/OnThisDay.jsx, hide for today). Milestone confetti already existed (FunEffects useMilestone) — kept. Click-to-open measured ~130ms dev build on 3000 titles.
- 1.7.9: Stats "Marathon Mode" card renamed "Binge Clock".
- 1.7.9: Removed mouse-following light glare/sheen on posters (tilt kept).
- 1.7.9: Settings → Library Management "On this day" on/off switch (OnThisDaySetting, key obsidian_cinema_otd_off).
- 1.7.9: Franchise Vault (components/franchise/*, lib/franchises.js) — collection_id backfilled via storyTags (/movie/{id}?append=keywords), TMDB /collection cache 30d in localStorage; tiles w/ fanned posters, progress ring, gold Complete badge; summary (count/complete/longest/closest); tabs All/In progress/Complete/Missing films; detail with parts in order, Missing/Coming, Binge Clock, Watch in order, Franchise night (Lobby); sidebar qf "franchises" + Open Vault chip; Tools item; movie card franchise chip + "Next in series" (plays next owned part); Stats Franchises card. Guide updated.
- 1.7.9 fix: Tools → Franchise Vault now always listed when library has titles (was hidden until first franchise found by background check); hint + Vault empty state show "Finding your franchises… X of Y checked".
- 1.7.9: TmdbFetchNotice amber pill (right of search, same slot as Updating library) while background TMDB franchise/story-tag fetch runs with 25+ titles left; X hides for the session; yields to the library-update pill.
- 1.7.9: Guide notes Franchise Vault is movies-only and TMDB pill count includes TV (story tags).
- 1.7.9 fix: Franchise Vault "Checking TMDB for every part…" spinner no longer sticks after closing/reopening the Vault mid-fetch.
- 1.7.9 fix: On This Day no longer tied to New Arrivals shelf/filters (was hidden when shelf off or a type/folder/filter active); uses filteredMovies, hides only during search/select; shows "Next up" line with nearest upcoming anniversary when none today.
- 1.7.9 LAUNCH PREP (not published): backend CHANGELOG 1.7.9 +12 highlights & spotlight (promo/franchise-vault.jpg, promo/smart-search.jpg); tour now 11 slides (Franchise Vault, Smart Search, Stats/On this day, custom entry); Settings About "New in v1.7.9" chips + rewritten feature list; LandingNewFeatures → Franchise Vault + Smart Search; landing FEATURES updated (31 themes, Smart Search, Franchise Vault, Poster maker); BannersAdmin "1.7.9 launch" template; docs/release_notes_v1.7.9.md (GitHub draft body); marketing_materials.md v1.7.9 + Launch Kit (checklist, banner, social, Reddit, email); scripts/launch_screenshots.py refreshes guide shots 04/05/08 + new 09/10/11 (fictional franchises, generated sequel posters); guide has Smart Search/Franchise shots + quick filters line; removed zz-still-test.webm; fix: Stats average year no longer shows "2,021" (CountUp grouping=false).
- RELEASE DAY steps: publish GitHub draft v1.7.9 with release notes → deploy website → Admin Banners "1.7.9 launch" template → post copy.
- 1.7.9 fix (root cause): On This Day empty for libraries matched by older versions (no full release_date stored). Background TMDB pass (storyTags) now also fills release_date (movie release_date / TV first_air_date, date_checked flag), using /movie|tv/{id}?append=keywords; OnThisDay shows "collecting release dates" line while running.
- 1.7.9: On This Day REMOVED completely at user request (component, setting, CSS, guide, changelog, tour, About, release notes, marketing). Guide screenshots re-taken without it.
- 2026-12-13: v1.7.9 RELEASED publicly (GitHub release published, website deployed). Next desktop changes need a version bump in frontend/package.json (1.7.10 or 1.8.0) before Save to GitHub; workflow skips already-published versions.
- 1.8.0 stream started: frontend/package.json bumped to 1.8.0 (private until user says "release day"). Public = 1.7.9.
- 1.8.0 perf fix: Stats page slow on large libraries — FranchiseStatsCard re-parsed the whole franchise cache (localStorage JSON) once per franchise (O(n²)); now parses once (readFranchiseCache). Measured 8,000 titles / 600 franchises: Stats ready in ~0.43s (dev build).
- 2026-12-14: HOTFIX 1.7.10 prepared (package.json 1.7.10; only change = Stats franchise-card perf fix). CHANGELOG entry + docs/release_notes_v1.7.10.md. After user publishes 1.7.10, bump package.json back to 1.8.0.
- 1.7.10: WhatsNewDialog/Settings use latestTourVersion() so 1.7.8→1.7.10 upgraders still get the 1.7.9 tour; 1.7.9→1.7.10 get the changelog dialog. Website deploy for 1.7.10 is safe (no 1.8.0 work yet).
- 1.7.10: MergePickerDialog now has tabs "Merge others into this card" / "Merge this card into another" (radio pick target → mergeManual(target,[this])). Changelog, release notes, guide updated.
- 1.7.10 perf: Franchise Vault — in-memory franchise cache (parse once), saves + re-renders every 25 lookups (was every lookup: O(n²) JSON + full re-render), 120ms gap, live done/total, tiles & Missing list paged 60 at a time (IntersectionObserver). Story tags flush every 100 titles (was 40). Measured 2,000 franchises: Vault opens 0.29s, 58ms blocked per 10s during fetch, ~7.5 lookups/s.
- 2026-12-14: v1.7.10 RELEASED (installer zip/exe not flagged; only GitHub "Source code (zip)" was blocked by Chrome). package.json bumped to 1.8.0 — 1.8.0 work is private until "release day".
- Web fix (2026-12-14): StatusBar, bottom padding and sidebar resize handle are desktop-only (Layout.jsx desktopMode); website sidebar fixed at 256px. Landing hero version from GET /api/latest-version (published GitHub release). Verified iteration_54/55. Needs website Redeploy.
- Web: Download buttons show "v1.7.10 (115 MB)" from /api/latest-version (version, file_name, size_bytes, sha256 of newest PUBLISHED release, cached 10 min); Download modal shows official file name, GitHub repo, SHA-256 + copy. Verified iteration_56. Needs website Redeploy.
- Web: Dashboard download card fixed — row layout only at lg+, text min-w-0, button "Download for Windows" with small "v1.7.10 · 115 MB · Windows 10/11" line beneath.
- 1.8.0: Pro licence works offline indefinitely after activation (removed 7-day offline grace; only server-confirmed deactivated/invalid_key removes Pro). Guide Pro chapter updated.
- 1.8.0 i18n PHASE 1: lib/i18n.js (t(text,vars) English-as-key, LANGUAGES en/de/es/fr/uk, setLanguage saves obsidian_cinema_language + reload, html lang), dictionaries lib/i18n/{de,es,fr,uk}.js, components/LanguagePicker.jsx (SVG flags + native names; sidebar header, compact when collapsed). Translated: sidebar nav/quick filters/backup/free box, Tools menu, toolbar (search, Update Library, Manage Folders, genre/sort menus + 13 sort labels), filter reminder, Local Library header, New Arrivals shelf, TMDB key banner, Smart toggle. Ukrainian headings use Manrope (Outfit lacks Cyrillic). PHASE 2 TODO: movie card/details, Settings, dialogs (Match Helper, Genre Manager, Franchise Vault, Manage Folders), Stats, Lobby, tour, toasts, licence/EULA screens, web dashboard; PHASE 3: TMDB language param; PHASE 4: website/guide/emails.
- 1.8.0 i18n PHASE 2 (2026-12-19): scripts/i18n_wrap.py auto-wrapped ~930 visible strings with tr() across LocalLibraryPage, Settings, Stats and 60+ components (tour slides via tr(slide.*)); scripts/i18n_translate.py (Emergent LLM, gpt-4.1) filled de/es/fr/uk dictionaries (~985 keys each; rerun to translate new keys). PHASE 3: tmdbGet adds language (de-DE/es-ES/fr-FR/uk-UA) to /movie|tv|collection/{id} detail calls only (search stays English); storyTags background pass refetches title (only if title===tmdb_title), overview, tagline, TMDB poster (not custom posters) when meta_lang !== current language; custom entries skipped; genres not localized. Folder count uses Intl.PluralRules.
- 1.8.0 i18n PHASE 2 DONE (2026-12-19): ~1,000 UI strings across Library, cards, Settings, Stats, Lobby, Vault, dialogs, toasts, tour translated (scripts/i18n_wrap.py, scripts/i18n_translate.py rerun after adding tr() text). NEVER wrap identifiers (variant/type/state values) in tr(). TMDB detail calls use the chosen language; storyTags background pass re-localizes title (only if title===tmdb_title), overview, tagline, TMDB posters; meta_lang per movie. Genres not localized. User Guide has a Language section. Tests: iteration_58-61. Known leftovers: some stat sub-lines, Ukrainian plural endings, numbers not locale-formatted.
- 1.8.0 i18n PHASE 3 (2026-12-20): plurals.js (CLDR forms per {n} key, built by scripts/i18n_plurals.py; rerun after i18n_translate.py; drop "{n} in the last 7 days"), trn()/trnWord() for count+noun, Number/Date toLocale* default to chosen language (pass numbers, not toLocaleString strings, to CountUp), num1() for ratings, tg() + lib/i18n/genres.js for TMDB genre display (stored names unchanged). Collections/Directories/License/Upgrade pages wrapped. Tests iteration_62-64.
- 1.8.0 i18n PHASE 4 (2026-12-20): decade labels "{d}s" key; PDF export embeds public/fonts/NotoSans-*.ttf (Cyrillic), translated + num1/tg; LanguagePicker first-launch tip (obsidian_cinema_language_tip_seen, offers navigator.language); Collections/Folders/License/Upgrade pages reviewed; scripts/i18n_review.py proofreading pass + noun lower-casing for uk/es/fr. Tests iteration_65-66.
- 1.8.0 i18n PHASE 5 (2026-12-20): website translated (Landing + FAQ + New features + screenshots + Download guide + Login + EULA note + Account dashboard), LanguagePicker in landing nav; price()/pct() local currency/percent on Upgrade/License/Landing/Account; 1.8.0 tour in lib/tourSlides.js (5 slides, last:true; language names kept native in dicts); Settings About chips = 1.8.0 features; dictionaries pruned of unused keys. NOTE: website translations go live only on the next website deploy (keep for release day). Tests iteration_67-68. Known: web Layout sidebar not collapsible on phones (pre-existing).
- 2026-12-20: Website phone layout: below 768px (web only) the sidebar is an off-canvas drawer (Layout phone/menuOpen, mobile top bar with menu + flag, backdrop, closes on navigation); main uses overflow-x-clip (keeps sticky top bar). Tests iteration_69-70.
- 2026-12-20: SAFE LANGUAGE SWITCHING: confirmation dialog (Switch with details / Menus only / Cancel; key obsidian_cinema_localize_details, detailsLanguage in i18n); en_copy + l10n_vals per movie (storyTags.applyLocalized), lib/detailsRestore.js restores English instantly at startup (flag obsidian_cinema_details_language_applied); user-edited fields and poster_custom never overwritten; englishTitle() before re-match/reset. Tests iteration_71-74 (74 = 100%).
- 2026-12-20: Fixed welcome-screen flash on launch: LocalLibraryPage reads movies, directories, trash and collections in lazy useState initializers (previously [] first paint + mount effects wrote [] over trash/collections). Tests iteration_75-76.
- 2026-12-20: Rolling backups: electron.js backup:save/list/load (userData/backups, newest 5 + biggest kept, legacy library_backup.json listed), lib/backups.js (daily auto backup ~20s after start when idle, safety copy before restore), Settings list with restore per copy; BackupStatus reads file names (no 10s full-file reads). Startup splash: public/index.html (Electron UA only) + components/StartupSplash.jsx for license loading. NOTE: i18n_plurals.py regenerates plurals.js; re-add uk "{n} hours" if lost. Tests iteration_77.
- 2026-12-23: Broken "VV\\..." paths: renameDirectory joined strings without separator and accepted half paths -> now movePath()/isAbsolutePath() (DirectoryDropdowns) + pathExists check, dialog stays open on error. Duplicate finder: "Remove broken entries" (relative paths, or missing file on connected drive, only when a healthy twin exists) -> Recently Deleted; per-entry Remove Entry also goes to Recently Deleted. Tests iteration_79.
- 2026-12-23: MissingFilesCheck (Settings, library-wide broken/missing/offline), Update path dialog Browse + DirMovePreview sample check, Re-link section steps + tip, 5 new auto-poster looks (noir, pulp, swiss "Bold blocks", filmstrip, marquee) + fitTitle auto-shrink. Tests iteration_80.

## 2026-12-23 Missing Files Alert (v1.8.0, private)
- MissingFilesNotice.jsx: background check ~8s after library loads (desktop only), amber bar with count, Review -> /settings#missing-files (auto-scroll + auto-scan), dismiss remembered until count grows. Tested iteration_82 (pass, HashRouter hash fix applied).

## 2026-12-28 Missing licence fix (backend, needs republish)
- ensure_license(user_id) in server.py: idempotent upsert, called from checkout-status, Stripe webhook and POST /api/admin/licenses/issue; emails the key via Emergent managed email (emailer.py, email_guard.py; reply-to billrules@gmail.com).
- GET /api/admin/licenses now returns pro_without_license; Admin > Licenses shows amber card with Issue licence buttons.
- /api/admin/usage rows have other_computer flag -> "Key used on another computer" badge.
- Prod cause: Dawid (user_997cd772e33b) paid 2026-12-28 but never hit the success page; Jelena key OBSIDIAN-490B-... reporting from second machine C568C980...

## 2026-12-28 Licence emails via owner Gmail
- emailer.send_email sends from Obsidian Cinema <obsidiancinemaplus@gmail.com> via Gmail connector (GMAIL_CONNECTION_ID in backend/.env, token from access-token with EMERGENT_LLM_KEY); falls back to Emergent managed email. Reply-to for managed: obsidiancinemaplus@gmail.com. Verified sending in preview.

## 2026-12-29 Admin tools
- Usage tab grouped per person (UsageInstalls.jsx) with search, filter chips (all/pro/free/gift/flagged), hide computers quiet 90+ days with Show all switch.
- Move licence to a new computer: POST /api/admin/licenses/move (validates active licence and that the computer checked in with that key); old computer kept in retired_machines and shown as Retired.
- Customer profile dialog (CustomerProfile.jsx): purchases, licences, computers, emails sent (email_log collection), admin notes (admin_notes collection via PUT /api/admin/customer/notes).
- Users and Licenses tabs: filter chips; licences used on another computer flagged. Tested: iteration_83 plus self-check after fixes.
- 2026-12-29: Purchase alert email to ADMIN_EMAIL on each new paid licence (_alert_purchase in ensure_license). Self-serve licence move on website account page (components/account/MyComputers.jsx; GET /api/license/my-computers, POST /api/license/move-self, 7-day cooldown via last_self_move_at, shared _move_license helper). my-license now also finds gift licences by email. Translations added de/es/fr/uk. Self-tested via curl + screenshot.

## 2026-12-29 Seven new languages (v1.8.0, private)
- Added pt (Brazil), it, pl, nl, ru, zh (Simplified), ja: dictionaries lib/i18n/{code}.js, plurals, genres EXTRA, LOCALE/TMDB codes, drawn flags, CN/JP/BR labels, CJK PDF font (public/fonts/NotoSansSC-Regular.ttf, ~10 MB), ru heading font, ja/zh line-break CSS.
- Translation pipeline in /app/scripts/i18n_translate: translate.py (Claude translate + GPT review), qa_pass.py (Gemini QA), judge.py (Claude arbitration), extra.py (later strings for all 11 languages). WARNING: do not re-run build_dicts.js now; extra.py/merge_actors.js appended entries directly to the dict files and plurals.js after it. For new strings, add them via extra.py-style append.
- Tested iteration_84 (12 languages UI, plurals, locale formats, CJK PDF); fixes applied after it.
- 2026-12-29 follow-ups: trc(text, ctx) helper in i18n.js for context keys "Text [ctx]" (speed grades, measurement nouns, TV SERIES [one show]); Stats actors line uses "{actors} {inMovies}" + plural "in {n} movies"; theme names translated in Settings + StatusBar; fps/ms units localised. Tested iterations 84-86 (all pass).
- 2026-12-29: LanguageShowcase.jsx ("Now in 12 languages" + 12 flag chips) on LandingPage (after features) and AccountDashboard download card (compact). Auto-shows only when /api/latest-version >= 1.8.0; preview with ?showcase=1. Self-tested via screenshot.
- 2026-12-29: Website language picker/tip show only en/de/es/fr/uk until public release >= 1.8.0 (useReleased in lib/latestRelease.js; ?showcase=1 previews). Desktop always shows all 12.
- 2026-12-30: Maintenance tools moved to Library Tools menu, each on its own page (#/tools/duplicates|auto-update|relink|missing-files|backups via pages/ToolPage.jsx; components/tools/DuplicateDetector, RelinkPanel, BackupRestorePanel extracted from SettingsPage). Backup & Restore also stays in Settings > Library Management. Missing-files notice Review -> /tools/missing-files?scan=1 (autoScan). Settings PerformanceCheck idle tiles fill column. Tested iteration_87.
- 2026-12-30: Tools menu shows missing-files count (session cache via saveMissing/readMissing/forgetMissing in MissingFilesCheck.jsx, event oc-missing-files; counts in Tools badge). Re-link scans several folders/drives in one go (Add folders… multi-select, Add my library drives, nested targets skipped, files de-duplicated). Tested iteration_88 + self-check of fixes.
- 2026-12-30: DriveReconnectHint.jsx replaces offline-drives chip: "Not connected: Z:, Y: · N" + popover per drive (nickname, "{n} cards waiting" plural), Check again (checkDrives), Show waiting titles (qf=offline). plural_keys.py/merge_plurals.js scripts for new plural keys. Self-tested with screenshots (en, pl).
- 2026-12-30: Stats Top-Rated Directors require >=10 films in library (lib/peopleStats.js), Top-Rated Actors >=20 films (StatsPage.jsx); small "at least N films" note beside each heading (12 langs).
- 2026-12-30: MinFilmsPicker (components/stats/MinFilmsPicker.jsx) on Top-Rated Directors/Actors: 3/5/10/15/20/30/50, saved in oc_min_director_films (10) / oc_min_actor_films (20); lists pre-sorted with 3+ films and filtered at render; empty message when nobody qualifies. Self-tested.
- 2026-12-31 RELEASE PREP 1.8.0: tour slides (Library care, Backups, Five new poster looks), Settings New-in chips, LandingNewFeatures v1.8.0 (promo/languages.jpg, promo/library-care.jpg via scripts/launch_screenshots_180.py), backend CHANGELOG 1.8.0, BannersAdmin V180 template, gift email 1.8.0, User Guide VERSION 1.8.0, docs/release_notes_v1.8.0.md, docs/RELEASE_DAY_v1.8.0.md, marketing_materials.md v1.8.0 Launch Kit. Website 12 languages + showcase unlock automatically once GitHub latest release is 1.8.0.

## Backlog (tagged for later)
- Translated User Guide: 11 translated PDFs (same 3-model pipeline), app/website open the guide in the chosen language with English fallback; screenshots stay English; reuse NotoSansSC for zh/ja; consider hosting on website only to keep installer small (+10-15 MB otherwise).

- 2026-12-31: v1.8.0 RELEASED publicly (user confirmed). Next version not yet chosen; package.json still 1.8.0. Any further desktop change needs a new version number.
- 2026-12-31: Development version is now v1.8.1 (fixes and small adjustments), private until user says "release day". frontend/package.json bumped.
- 2026-12-31 (1.8.1 web): Admin Usage quiet cut-off 60 days; Quarantined filter (free, no licence, 0 movies, and 1 session or quiet 60+ days; Pro/gift never; auto-returns), per-row and bulk Remove via POST /api/admin/usage/remove (deletes only free unlicensed records). Usage list cap raised to 20000. Self-tested.
- 2027-01-01 (1.8.1): Franchise Vault > Missing films: Copy list / Save as TXT / Save as PDF (components/franchise/MissingExport.jsx, plain "Title (Year)" A-Z, deduped, released films only); vault tab labels + "{n} missing" translated; loadFonts/newDoc exported from PdfExportDialog. Over-limit banner translated. Self-tested (clipboard, txt, pdf). Test harness tests/relink_missing_iter88.py now reads app version from package.json.
- 2027-01-01 (1.8.1): Franchise Vault wishlist: click missing films to tick (localStorage obsidian_cinema_missing_wishlist), "Export only ticked (N)" checkbox + Clear ticks; per-franchise Copy button; remaining vault English strings ({n} owned, {n} to go, {a} of {b} owned, {n} coming, You own every released part) translated. Self-tested.
- 2027-01-01 (1.8.1): Found It alert (components/franchise/useFoundIt.js, used in LocalLibraryPage): when a tmdb id newly appears that is a part in a cached franchise, toast "Found it! Title (Year)" + "It was missing from X" / "X is now complete" (4+ at once => one summary toast), delayed 1.5s; auto-unticks from wishlist (event oc-wishlist). tests/auto_match_harness.py now mocks pathExists, checkRoots, rescanFolder. Self-tested with TMDB mock.
- 2027-01-01 (1.8.1): Library card favourite star hit area enlarged to 48x36 px invisible button (visible star unchanged), move menu raised to z-30 so it stays clickable; aria labels Add/Remove from favorites (12 langs). Self-tested near-miss click.
- 2027-01-01 (1.8.1): Franchise Vault sort A-Z (default, saved obsidian_cinema_franchise_sort) / Most owned; Back to top button inside vault (after 600px scroll); F key toggles favourite on hovered library card (skipped in inputs/dialogs; star tooltip shows (F)); "Showing {a} of {b} titles" translated. Self-tested.


## Security audit fixes (Jan 2027, v1.8.1 private)
- Only own website origins (SITE_ORIGINS in backend/.env + same host) get credentialed CORS; cross-site POST/PUT/PATCH/DELETE blocked by Origin check (null/file:// allowed for desktop).
- Poster download restricted to real image files in poster folder (no path traversal).
- Legacy desktop-only server endpoints (filesystem, directories, collections, scan, movies, stats, settings write/test, posters/cache) admin-only.
- One purchase licence per buyer (unique partial index purchase_owner); keys masked in logs; Stripe return address must be own site; checkout-status unknown id -> 404; usage ping validates input and only marks Pro when key is bound to that machine.
- Tamper-proof offline licence: activate/validate return Ed25519 signed token (LICENSE_SIGNING_KEY in backend/.env; public key in electron.js). Electron main verifies; unsigned/edited licence = Free until one online check. Existing 1.8.0 Pro users need internet once after updating to 1.8.1.
- Tests: backend/tests/test_security_audit.py (63 pass). Report iteration_89.
- To verify after publish: sign in on www.obsidiancinema.com and open Admin; run Security Audit again.
- Licence sharing alert: usage ping from a computer other than the activated one emails the admin (at most once per key per 24h, field last_sharing_alert_at).
- LicenseCheckBanner (desktop, in Layout): amber banner + "Check now" while the licence is unverified; green "Licence confirmed" note once it passes. Translated into all 12 languages.
- Licence on a second computer (v1.8.1): /license/validate returns machine_mismatch with in_grace/grace_until (7 days, counted server-side in db.licence_grace per key+machine) and next_move. App: status 'grace' = Pro with amber banner, 'moved' = Free; LicenseMoveBanner "Move my licence here" -> POST /api/license/move-here (7-day cooldown shared with website move and /license/deactivate via last_self_move_at). Old app builds still treat mismatch as Pro.
- Audit follow-up fixes: null/file:// origins are only allowed when no website login cookie is sent; AI suggestions limited to 10/min per IP with size caps; localhost removed from SITE_ORIGINS.
- Remaining P3 hardening: public /api/settings shows the last 4 characters of the TMDB key and the server folder; Electron openExternal/openPath accept any scheme; /license/generate skips purchase_owner; referral credit race in checkout-status.
- Public /api/settings and /api/config no longer show the last 4 characters of the TMDB key or the server poster folder.
- Licence move history: every move is logged in license_keys.move_history {from,to,at,by: admin|website|app|deactivate}; Admin customer profile shows it newest first (MoveHistory.jsx). Older moves appear from retired_machines as "Before move history started".
- LicenseCheckBanner: amber "needs a check" notice only appears if the check is still pending after 4s (no flash for online users); the green confirmed note still shows.
- Weekly move summary: .emergent/crons.yml "move-summary" (Mondays 14:00 UTC) -> POST /api/cron/move-summary (Bearer WEBHOOK_CRON_SECRET in backend/.env, idempotent via db.cron_runs). Emails the admin the licences with 2+ moves in the last 30 days; no email when there are none.
