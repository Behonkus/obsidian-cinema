import { useState } from "react";
import { Check, X } from "lucide-react";
import { LANGUAGES, currentLanguage, setLanguage, t, hasChosenLanguage, localizeDetails } from "@/lib/i18n";
import { useReleased } from "@/lib/latestRelease";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Drawn flags (Windows can't show flag emoji)
const FLAGS = {
  en: (
    <svg viewBox="0 0 60 30"><clipPath id="ocuk"><path d="M0,0 v30 h60 v-30 z" /></clipPath><g clipPath="url(#ocuk)"><path d="M0,0 v30 h60 v-30 z" fill="#012169" /><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" /><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2.5" /><path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" /><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" /></g></svg>
  ),
  de: <svg viewBox="0 0 5 3"><rect width="5" height="1" fill="#000" /><rect y="1" width="5" height="1" fill="#DD0000" /><rect y="2" width="5" height="1" fill="#FFCE00" /></svg>,
  es: <svg viewBox="0 0 750 500"><rect width="750" height="500" fill="#AA151B" /><rect y="125" width="750" height="250" fill="#F1BF00" /></svg>,
  fr: <svg viewBox="0 0 3 2"><rect width="1" height="2" fill="#002395" /><rect x="1" width="1" height="2" fill="#fff" /><rect x="2" width="1" height="2" fill="#ED2939" /></svg>,
  uk: <svg viewBox="0 0 3 2"><rect width="3" height="1" fill="#0057B7" /><rect y="1" width="3" height="1" fill="#FFD700" /></svg>,
  pt: <svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#009C3B" /><polygon points="10,1.7 18.3,7 10,12.3 1.7,7" fill="#FFDF00" /><circle cx="10" cy="7" r="3.5" fill="#002776" /></svg>,
  it: <svg viewBox="0 0 3 2"><rect width="1" height="2" fill="#009246" /><rect x="1" width="1" height="2" fill="#fff" /><rect x="2" width="1" height="2" fill="#CE2B37" /></svg>,
  pl: <svg viewBox="0 0 8 5"><rect width="8" height="2.5" fill="#fff" /><rect y="2.5" width="8" height="2.5" fill="#DC143C" /></svg>,
  nl: <svg viewBox="0 0 9 6"><rect width="9" height="2" fill="#AE1C28" /><rect y="2" width="9" height="2" fill="#fff" /><rect y="4" width="9" height="2" fill="#21468B" /></svg>,
  ru: <svg viewBox="0 0 9 6"><rect width="9" height="2" fill="#fff" /><rect y="2" width="9" height="2" fill="#0039A6" /><rect y="4" width="9" height="2" fill="#D52B1E" /></svg>,
  zh: <svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#DE2910" /><polygon points="5.00,2.00 5.68,4.07 7.85,4.07 6.09,5.36 6.76,7.43 5.00,6.15 3.24,7.43 3.91,5.36 2.15,4.07 4.32,4.07" fill="#FFDE00" /></svg>,
  ja: <svg viewBox="0 0 3 2"><rect width="3" height="2" fill="#fff" /><circle cx="1.5" cy="1" r="0.6" fill="#BC002D" /></svg>,
};

export const Flag = ({ code, className = "w-5 h-3.5" }) => (
  <span className={"inline-block overflow-hidden rounded-[2px] ring-1 ring-white/20 shrink-0 [&>svg]:w-full [&>svg]:h-full [&>svg]:block " + className}>
    {FLAGS[code]}
  </span>
);

const TIP_KEY = "obsidian_cinema_language_tip_seen";
const SWITCH = {
  de: "Auf Deutsch wechseln", es: "Cambiar a español", fr: "Passer en français", uk: "Перейти на українську",
  pt: "Mudar para português", it: "Passa all'italiano", pl: "Przełącz na polski", nl: "Overschakelen naar Nederlands",
  ru: "Переключить на русский", zh: "切换到简体中文", ja: "日本語に切り替える",
};
// Traditional Chinese (Taiwan, Hong Kong) isn't offered, so it gets no one-click suggestion
const systemLang = () => {
  const full = typeof navigator !== "undefined" ? (navigator.language || "").toLowerCase() : "";
  return /^zh-(tw|hk|mo|hant)/.test(full) ? "" : full.slice(0, 2);
};

// The website keeps the 7 languages added in 1.8.0 hidden until 1.8.0 is the public release
const FIRST_FIVE = ["en", "de", "es", "fr", "uk"];
const useOffered = () => {
  const released = useReleased("1.8.0");
  const desktop = typeof window !== "undefined" && !!window.electronAPI?.isElectron?.();
  return desktop || released ? LANGUAGES : LANGUAGES.filter((l) => FIRST_FIVE.includes(l.code) || l.code === currentLanguage);
};

// First-launch bubble pointing at the flag; offers the system language in one click
const LanguageTip = ({ onClose, align, onPick, langs }) => {
  const sys = (systemLang() === "ua" ? "uk" : systemLang());
  const all = langs.length === LANGUAGES.length;
  return (
    <div role="dialog" className={"absolute top-full mt-2 z-50 w-64 max-w-[calc(100vw-2rem)] " + (align === "right" ? "right-0" : "left-0") + " rounded-lg border border-primary/40 bg-popover p-3 shadow-xl oc-chip-in"} data-testid="language-tip">
      <span className={"absolute -top-1.5 w-3 " + (align === "right" ? "right-3" : "left-3") + " h-3 rotate-45 bg-popover border-l border-t border-primary/40"} />
      <button type="button" onClick={onClose} className="absolute right-1.5 top-1.5 p-1 text-muted-foreground hover:text-foreground" aria-label={t("Close")} data-testid="language-tip-close"><X className="w-3.5 h-3.5" /></button>
      <p className="text-sm font-semibold pr-5">{t("Choose your language here")}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{all ? "Sprache · Idioma · Langue · Lingua · Język · Taal · Мова · Язык · 语言 · 言語" : "Sprache · Idioma · Langue · Мова"}</p>
      <div className="flex flex-wrap gap-1.5 mt-2">{langs.map((l) => <Flag key={l.code} code={l.code} />)}</div>
      <div className="flex items-center gap-2 mt-3">
        {SWITCH[sys] && langs.some((l) => l.code === sys) && (
          <button type="button" onClick={() => { onClose(); onPick(sys); }} className="flex items-center gap-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground px-2.5 py-1.5 hover:bg-primary/90 transition-colors" data-testid="language-tip-switch">
            <Flag code={sys} className="w-4 h-3" />{SWITCH[sys]}
          </button>
        )}
        <button type="button" onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground px-1.5 py-1.5" data-testid="language-tip-ok">{t("Got it")}</button>
      </div>
    </div>
  );
};

// Asks before movie details follow a new language; English details are kept and come back instantly
const ConfirmLanguage = ({ code, onCancel }) => {
  const lang = LANGUAGES.find((l) => l.code === code);
  return (
    <Dialog open={!!code} onOpenChange={(o) => { if (!o) onCancel(); }}>
      <DialogContent className="max-w-md" data-testid="language-confirm-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">{lang && <Flag code={lang.code} />}{t("Switch to {lang}?", { lang: lang ? lang.name : "" })}</DialogTitle>
          <DialogDescription>{t("Menus and screens will change right away. Movie titles, synopses and posters can also come from TMDB in this language; they update quietly in the background.")}</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-emerald-400" data-testid="language-confirm-safe">{t("Your English movie details are kept safe and come back instantly when you switch back to English. Titles you renamed and posters you chose are never changed.")}</p>
        <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row">
          <Button variant="ghost" onClick={onCancel} data-testid="language-confirm-cancel">{t("Cancel")}</Button>
          <Button variant="outline" onClick={() => setLanguage(code, false)} data-testid="language-confirm-menus-only">{t("Menus only")}</Button>
          <Button onClick={() => setLanguage(code, true)} data-testid="language-confirm-switch">{t("Switch, with movie details")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const LanguagePicker = ({ compact, tipAlign }) => {
  const [pending, setPending] = useState(null);
  const langs = useOffered();
  const hasLibrary = () => { try { return (localStorage.getItem("obsidian_cinema_local_movies") || "[]").length > 2; } catch { return false; } };
  const pick = (code) => (code === "en" || !hasLibrary() ? setLanguage(code, code === "en" ? localizeDetails : true) : setPending(code));
  const cur = LANGUAGES.find((l) => l.code === currentLanguage);
  const [tip, setTip] = useState(() => !hasChosenLanguage && !localStorage.getItem(TIP_KEY));
  const closeTip = () => { localStorage.setItem(TIP_KEY, "1"); setTip(false); };
  return (
    <div className="relative">
    <DropdownMenu onOpenChange={(o) => { if (o && tip) closeTip(); }}>
      <DropdownMenuTrigger asChild>
        <button type="button" title={t("Language") + ": " + cur.name}
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-white/5 transition-colors" data-testid="language-picker-btn">
          <Flag code={cur.code} />
          {!compact && <span className="text-[11px] font-semibold uppercase whitespace-nowrap text-muted-foreground">{{ uk: "UA", pt: "BR", zh: "CN", ja: "JP" }[cur.code] || cur.code}</span>}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 max-h-[70vh] overflow-y-auto" data-testid="language-picker-menu">
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("Language")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {langs.map((l) => (
          <DropdownMenuItem key={l.code} onSelect={() => pick(l.code)} className="gap-2 cursor-pointer" data-testid={`language-option-${l.code}`}>
            <Flag code={l.code} />
            <span className="flex-1 text-sm">{l.name}</span>
            {l.code === currentLanguage && <Check className="w-3.5 h-3.5 text-primary" />}
            {l.code === currentLanguage && l.code !== "en" && !localizeDetails && <span className="text-[10px] text-muted-foreground whitespace-nowrap" data-testid="language-menus-only-badge">{t("menus only")}</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
    {tip && <LanguageTip onClose={closeTip} align={tipAlign} onPick={pick} langs={langs} />}
    <ConfirmLanguage code={pending} onCancel={() => setPending(null)} />
    </div>
  );
};
