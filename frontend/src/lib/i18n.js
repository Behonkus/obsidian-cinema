import de from "@/lib/i18n/de";
import es from "@/lib/i18n/es";
import fr from "@/lib/i18n/fr";
import uk from "@/lib/i18n/uk";
import pt from "@/lib/i18n/pt";
import it from "@/lib/i18n/it";
import pl from "@/lib/i18n/pl";
import nl from "@/lib/i18n/nl";
import ru from "@/lib/i18n/ru";
import zh from "@/lib/i18n/zh";
import ja from "@/lib/i18n/ja";
import plurals from "@/lib/i18n/plurals";
import genres from "@/lib/i18n/genres";

// English text is the key; each dictionary maps it to the translation. Missing entries fall back to English.
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "uk", name: "Українська" },
  { code: "pt", name: "Português (Brasil)" },
  { code: "it", name: "Italiano" },
  { code: "pl", name: "Polski" },
  { code: "nl", name: "Nederlands" },
  { code: "ru", name: "Русский" },
  { code: "zh", name: "简体中文" },
  { code: "ja", name: "日本語" },
];
const DICTS = { de, es, fr, uk, pt, it, pl, nl, ru, zh, ja };
const KEY = "obsidian_cinema_language";

const saved = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
export const hasChosenLanguage = LANGUAGES.some((l) => l.code === saved);
export const currentLanguage = LANGUAGES.some((l) => l.code === saved) ? saved : "en";
if (typeof document !== "undefined") document.documentElement.lang = currentLanguage;

export const LOCALE = { en: "en-US", de: "de-DE", es: "es-ES", fr: "fr-FR", uk: "uk-UA", pt: "pt-BR", it: "it-IT", pl: "pl-PL", nl: "nl-NL", ru: "ru-RU", zh: "zh-CN", ja: "ja-JP" }[currentLanguage];

// Numbers everywhere follow the chosen language (3,000 in English, 3.000 in German)
const nativeToLocale = Number.prototype.toLocaleString;
// eslint-disable-next-line no-extend-native
Number.prototype.toLocaleString = function (locales, opts) { return nativeToLocale.call(this, locales === undefined ? LOCALE : locales, opts); };

["toLocaleDateString", "toLocaleString", "toLocaleTimeString"].forEach((fn) => {
  const native = Date.prototype[fn];
  // eslint-disable-next-line no-extend-native
  Date.prototype[fn] = function (locales, opts) { return native.call(this, locales === undefined ? LOCALE : locales, opts); };
});

const rules = new Intl.PluralRules(LOCALE);
const numParts = new Intl.NumberFormat(LOCALE).formatToParts(1000.5);
const GROUP = (numParts.find((p) => p.type === "group") || {}).value || ",";
const DECIMAL = (numParts.find((p) => p.type === "decimal") || {}).value || ".";
const toNum = (v) => (typeof v === "number" ? v : String(v).trim() === "" ? NaN : Number(String(v).split(GROUP).join("").split(DECIMAL).join(".")));
const countOf = (vars) => {
  if ("n" in vars) return toNum(vars.n);
  const k = Object.keys(vars).find((x) => Number.isFinite(toNum(vars[x])));
  return k === undefined ? NaN : toNum(vars[k]);
};

export function t(text, vars) {
  const dict = DICTS[currentLanguage];
  const forms = vars && (plurals[currentLanguage] || {})[text];
  const n = forms ? countOf(vars) : NaN;
  let out = (forms && Number.isFinite(n) && (forms[rules.select(n)] || forms.other)) || (dict && dict[text]) || text;
  // Keep the key's leading/trailing spaces, which translations tend to drop
  if (out !== text) out = text.match(/^\s*/)[0] + out.trim() + text.match(/\s*$/)[0];
  if (vars) Object.keys(vars).forEach((k) => { out = out.split(`{${k}}`).join(typeof vars[k] === "number" ? vars[k].toLocaleString() : vars[k]); });
  return out;
}

// Same English word with a different meaning ("Slow" as a grade vs a speed): looks up "Slow [grade]" first
export const trc = (text, ctx, vars) => ((DICTS[currentLanguage] || {})[`${text} [${ctx}]`] ? t(`${text} [${ctx}]`, vars) : t(text, vars));

// "5 titles" with the right plural form for the chosen language
export function trn(n, one, other) {
  const key = "{n} " + other;
  if ((plurals[currentLanguage] || {})[key] || (DICTS[currentLanguage] || {})[key]) return t(key, { n });
  return n.toLocaleString() + " " + t(n === 1 ? one : other);
}

// Just the unit word for a count shown separately ("годин" under 1 068)
export const trnWord = (n, one, other) => trn(n, one, other).replace(n.toLocaleString(), "").trim();

// US-dollar prices in the local style ($25, 25 $), whole amounts without cents
export const price = (x) => Number(x).toLocaleString(undefined, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: Number(x) % 1 ? 2 : 0, maximumFractionDigits: 2 });

// Percentages in the local style (20%, 20 %)
export const pct = (x) => (Number(x) / 100).toLocaleString(undefined, { style: "percent", maximumFractionDigits: 1 });

// One decimal in the chosen language style (7.5 / 7,5)
export const num1 = (x) => Number(x).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Genre names shown in the chosen language; the stored English name still drives filters and colours
export const tg = (g) => (genres[currentLanguage] || {})[g] || g;

// Reloads so every screen (and labels built when the app starts) picks up the new language
// Whether movie details (titles, synopses, posters) follow the language too, or only the menus do
const DETAILS_KEY = "obsidian_cinema_localize_details";
export const localizeDetails = typeof localStorage === "undefined" || localStorage.getItem(DETAILS_KEY) !== "0";
export const detailsLanguage = localizeDetails ? currentLanguage : "en";

export function setLanguage(code, details = true) {
  if (code === currentLanguage && details === localizeDetails) return;
  localStorage.setItem(KEY, code);
  localStorage.setItem(DETAILS_KEY, details ? "1" : "0");
  window.location.reload();
}
export const tr = t;

// TMDB language codes for movie details in the chosen language
export const TMDB_LANGUAGE = { en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', uk: 'uk-UA', pt: 'pt-BR', it: 'it-IT', pl: 'pl-PL', nl: 'nl-NL', ru: 'ru-RU', zh: 'zh-CN', ja: 'ja-JP' };
