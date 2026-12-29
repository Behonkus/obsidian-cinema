import { motion } from "framer-motion";
import { Languages } from "lucide-react";
import { LANGUAGES, tr, currentLanguage, setLanguage } from "@/lib/i18n";
import { Flag } from "@/components/LanguagePicker";
import { useLatestRelease } from "@/lib/latestRelease";

const newer = (v, min) => {
  const a = String(v).split(".").map(Number), b = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i];
  return true;
};

// Shows once 1.8.0 is the public release (or with ?showcase=1 to preview it before release day)
export const LanguageShowcase = ({ compact }) => {
  const rel = useLatestRelease();
  const preview = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("showcase") === "1";
  if (!preview && !(rel && newer(rel.version, "1.8.0"))) return null;
  const flags = (
    <div className="flex flex-wrap gap-2" data-testid="language-showcase-flags">
      {LANGUAGES.map((l, i) => (
        <motion.button type="button" key={l.code} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}
          onClick={() => l.code !== currentLanguage && setLanguage(l.code, true)} aria-pressed={l.code === currentLanguage} title={l.name}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs transition-colors hover:border-primary/60 hover:bg-primary/10 ${l.code === currentLanguage ? "border-primary bg-primary/15 text-foreground" : "bg-secondary/60 border-border"}`}
          data-testid={`language-showcase-${l.code}`}>
          <Flag code={l.code} className="w-4 h-3 rounded-[2px] overflow-hidden" />
          {l.name}
        </motion.button>
      ))}
    </div>
  );
  if (compact) {
    return (
      <div className="mt-4 pt-4 border-t border-border/50 space-y-2" data-testid="language-showcase">
        <p className="text-xs font-semibold flex items-center gap-1.5"><Languages className="w-3.5 h-3.5 text-primary" />{tr("Now in 12 languages")}</p>
        {flags}
      </div>
    );
  }
  return (
    <section className="py-16 md:py-20 px-6 border-t border-border/30" data-testid="language-showcase">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-base md:text-lg font-[Outfit] font-semibold text-primary mb-2 flex items-center gap-2"><Languages className="w-5 h-5" />{tr("Now in 12 languages")}</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl">{tr("Menus, movie details from TMDB, dates and the printable catalogue all follow your language. Switch any time from the flag in the top bar.")}</p>
        {flags}
      </div>
    </section>
  );
};
