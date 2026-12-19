import { Check } from "lucide-react";
import { LANGUAGES, currentLanguage, setLanguage, t } from "@/lib/i18n";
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
};

export const Flag = ({ code, className = "w-5 h-3.5" }) => (
  <span className={"inline-block overflow-hidden rounded-[2px] ring-1 ring-white/20 shrink-0 [&>svg]:w-full [&>svg]:h-full [&>svg]:block " + className}>
    {FLAGS[code]}
  </span>
);

export const LanguagePicker = ({ compact }) => {
  const cur = LANGUAGES.find((l) => l.code === currentLanguage);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title={t("Language") + ": " + cur.name}
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-white/5 transition-colors" data-testid="language-picker-btn">
          <Flag code={cur.code} />
          {!compact && <span className="text-[11px] font-semibold uppercase text-muted-foreground">{cur.code === "uk" ? "UA" : cur.code}</span>}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44" data-testid="language-picker-menu">
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("Language")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LANGUAGES.map((l) => (
          <DropdownMenuItem key={l.code} onSelect={() => setLanguage(l.code)} className="gap-2 cursor-pointer" data-testid={`language-option-${l.code}`}>
            <Flag code={l.code} />
            <span className="flex-1 text-sm">{l.name}</span>
            {l.code === currentLanguage && <Check className="w-3.5 h-3.5 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
