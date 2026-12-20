// Back in English: put every card's saved English details back at once (no TMDB calls).
// Fields the user edited while in another language are kept as they are.
import { detailsLanguage } from "@/lib/i18n";

const LIBRARY_KEY = "obsidian_cinema_local_movies";
const APPLIED_KEY = "obsidian_cinema_details_language_applied";
const FIELDS = ["title", "overview", "tagline", "poster_path"];

export function restoreEnglish(m) {
  if (!m || !m.en_copy) return m;
  const c = m.en_copy, v = m.l10n_vals || {};
  const out = { ...m, meta_lang: "en" };
  FIELDS.forEach((f) => { if (f === 'poster_path' && m.poster_custom) return; if (v[f] === undefined || (m[f] ?? null) === (v[f] ?? null)) out[f] = c[f]; });
  if (out.title === c.title) out.tmdb_title = c.tmdb_title;
  out.aka = c.aka;
  delete out.en_copy; delete out.l10n_vals; delete out.poster_en;
  return out;
}

function run() {
  if (typeof localStorage === "undefined") return;
  if (detailsLanguage !== "en") { localStorage.setItem(APPLIED_KEY, detailsLanguage); return; }
  if (localStorage.getItem(APPLIED_KEY) === "en") return;
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.some((m) => m && m.en_copy)) localStorage.setItem(LIBRARY_KEY, JSON.stringify(list.map(restoreEnglish)));
    }
    localStorage.setItem(APPLIED_KEY, "en");
  } catch (e) {
    console.error("Restoring English details failed", e);
  }
}

run();
