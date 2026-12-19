import de from "@/lib/i18n/de";
import es from "@/lib/i18n/es";
import fr from "@/lib/i18n/fr";
import uk from "@/lib/i18n/uk";

// English text is the key; each dictionary maps it to the translation. Missing entries fall back to English.
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "uk", name: "Українська" },
];
const DICTS = { de, es, fr, uk };
const KEY = "obsidian_cinema_language";

const saved = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
export const currentLanguage = LANGUAGES.some((l) => l.code === saved) ? saved : "en";
if (typeof document !== "undefined") document.documentElement.lang = currentLanguage;

export function t(text, vars) {
  const dict = DICTS[currentLanguage];
  let out = (dict && dict[text]) || text;
  // Keep the key's leading/trailing spaces, which translations tend to drop
  if (out !== text) out = text.match(/^\s*/)[0] + out.trim() + text.match(/\s*$/)[0];
  if (vars) Object.keys(vars).forEach((k) => { out = out.split(`{${k}}`).join(vars[k]); });
  return out;
}

// Reloads so every screen (and labels built when the app starts) picks up the new language
export function setLanguage(code) {
  if (code === currentLanguage) return;
  localStorage.setItem(KEY, code);
  window.location.reload();
}
export const tr = t;

// TMDB language codes for movie details in the chosen language
export const TMDB_LANGUAGE = { en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', uk: 'uk-UA' };
