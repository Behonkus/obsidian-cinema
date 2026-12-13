# Release Day — Obsidian Cinema v1.7.9

Do these in order. Total time: about 20–30 minutes.

## 0. Before you start (the day before is fine)
1. Make sure the latest code is saved to GitHub (chat input → **Save to GitHub**) and that the build finished:
   GitHub → `Behonkus/obsidian-cinema` → **Actions** tab → newest "Build Windows" run shows a green tick.
2. Install that draft build on your own PC one last time and click through the main features.
   If you find a problem, fix it first — every Save to GitHub replaces the draft, users still see nothing.

## 1. Publish the desktop update on GitHub
1. Go to https://github.com/Behonkus/obsidian-cinema/releases
2. Find **v1.7.9** marked **Draft** (only you can see it). Click the pencil (Edit) icon.
3. Check the **Assets** list contains the installer `.exe`, its `.exe.blockmap`, `latest.yml` and the `Obsidian-Cinema-Setup-v1.7.9.zip` (used by the website download).
   If `latest.yml` is missing, stop — the app can't auto-update without it. Re-run the build.
4. In the description box, delete anything there and paste the whole contents of `docs/release_notes_v1.7.9.md`.
5. Make sure **Set as the latest release** is ticked and **Set as a pre-release** is NOT ticked.
6. Click **Publish release**.

What happens next: every installed copy checks GitHub when it opens and every 6 hours while running.
Users get the "Update available" prompt, the update downloads, and installs on restart.
To confirm: open your own copy (if still on 1.7.8) → Settings → **Check for updates**.

## 2. Publish the website
1. Here in Emergent, click **Deploy** (top right) → **Deploy** / **Redeploy**. Wait for it to finish (a few minutes).
2. Open www.obsidiancinema.com in a private/incognito window and check:
   - the "New in v1.7.9" section shows the Franchise Vault and Smart Search,
   - **Download** goes to the 1.7.9 release,
   - User Guide opens and shows the new chapters.

This also puts the 1.7.9 changelog live, so the in-app "What's new" and update prompt show the new notes.

## 3. Turn on the news banner (for people still on older versions)
1. On www.obsidiancinema.com, sign in with your admin account and open **Admin** → **Banners** tab.
2. Click **Use "1.7.9 launch" template**. The form fills in (title, message, "Get 1.7.9" button, shown to versions older than 1.7.9).
3. Optional: set an **Ends** date about 3–4 weeks out so it retires itself.
4. Click **Publish banner**. It should show as **Live**.
   Pause or edit it any time from the same list.

## 4. Announce it
All copy is in `marketing_materials.md` → **v1.7.9 Launch Kit**:
- Short post for X / Bluesky / Threads
- Facebook / Discord post
- Reddit post (check each subreddit's self-promotion rules first; space posts out over a few days)
- Newsletter email (subject line included)
Images to attach: `frontend/public/promo/franchise-vault.jpg` and `frontend/public/promo/smart-search.jpg`
(also live at www.obsidiancinema.com/promo/franchise-vault.jpg and /promo/smart-search.jpg after step 2).

## 5. After release
- Watch GitHub Issues and the support inbox for the first 48 hours.
- Any further changes need a new version number (1.7.10 or 1.8.0) — a published 1.7.9 is never overwritten.
- Tell the builder "1.7.9 is released" so new work starts on the next version.
