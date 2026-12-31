# Release Day — Obsidian Cinema v1.8.0

Do these in order. Total time: about 20–30 minutes.

## 1. Save the latest code to GitHub
1. In this chat, use **Save to GitHub** (in the chat input).
2. On GitHub → `Behonkus/obsidian-cinema` → **Actions**, wait for the newest "Build Windows" run to show a green tick (about 10–15 minutes).
3. Optional but recommended: install that draft build on your own PC and click through the language menu, Tools menu and a backup restore.
   If you find a problem, tell the builder; every Save to GitHub replaces the draft, users still see nothing.

## 2. Publish the desktop update on GitHub
1. Go to https://github.com/Behonkus/obsidian-cinema/releases
2. Find **v1.8.0** marked **Draft**. Click the pencil (Edit) icon.
3. Check **Assets** contains the installer `.exe`, its `.exe.blockmap`, `latest.yml` and `Obsidian-Cinema-Setup-v1.8.0.zip`.
   If `latest.yml` is missing, stop: the app can't auto-update without it. Re-run the build.
4. Delete anything in the description box and paste the whole contents of `docs/release_notes_v1.8.0.md`.
5. Tick **Set as the latest release**; make sure **Set as a pre-release** is NOT ticked.
6. Click **Publish release**.

Installed copies check GitHub when they open and every 6 hours, then show "Update available".
To confirm: on a PC still on 1.7.10 → Settings → **Check for updates**.

## 3. Publish the website
1. Here in Emergent, click **Deploy** → **Redeploy** and wait for it to finish.
2. Open www.obsidiancinema.com in a private window. Within about 10 minutes of step 2:
   - the badge under the menu says **v1.8.0** and Download offers 1.8.0,
   - the language menu offers all **12 languages**, and the "Now in 12 languages" flags section shows,
   - "New in v1.8.0" shows the language and Library care pictures,
   - the User Guide opens and says 1.8.0 on the cover.

## 4. Turn on the news banner (users still on older versions)
1. Sign in on www.obsidiancinema.com → **Admin** → **Banners**.
2. Pause or end the old 1.7.9 banner if it is still live.
3. Click **Use "1.8.0 launch" template**, optionally set an **Ends** date 3–4 weeks out, then **Publish banner**.

## 5. Announce it
Copy is in `marketing_materials.md` → **v1.8.0 Launch Kit**.
Images: `frontend/public/promo/languages.jpg` and `frontend/public/promo/library-care.jpg`
(also at www.obsidiancinema.com/promo/languages.jpg and /promo/library-care.jpg after step 3).

## 6. After release
- Watch the support inbox and GitHub Issues for 48 hours.
- Any further change needs a new version number (1.8.1 or 1.9.0); a published 1.8.0 is never overwritten.
- Tell the builder "1.8.0 is released" so new work starts on the next version.
