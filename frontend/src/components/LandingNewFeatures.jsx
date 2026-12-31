import { motion } from "framer-motion";
import { Languages, Wrench, Sparkles, Check } from "lucide-react";
import { tr } from "@/lib/i18n";

const FEATURES = [
  {
    icon: Languages,
    kicker: tr("Now in 12 languages"),
    title: tr("Your library, in your language."),
    text: tr("Switch the whole app from the flag at the top: menus, messages, Stats and the printable catalogue. Movie titles, synopses and posters come from TMDB in your language too, and your own edits are always kept."),
    points: [tr("English, Deutsch, Español, Français, Українська, Português, Italiano, Polski, Nederlands, Русский, 简体中文 and 日本語"), tr("Numbers, dates and genres the local way"), tr("Switch back to English any time; your English details are kept")],
    image: "/promo/languages.jpg",
    alt: tr("The library in German with the language menu open"),
  },
  {
    icon: Wrench,
    kicker: tr("Library care"),
    title: tr("Moved your drives? Nothing gets lost."),
    text: tr("The Tools menu now has a page for every maintenance job. Find cards whose files have gone, re-link whole drives in one go so posters and details stay put, and see at a glance which drives are unplugged."),
    points: [tr("Daily automatic backups; restore any of the last 5"), tr("Duplicate Detection cleans up broken entries"), tr("Five new auto-made poster looks")],
    image: "/promo/library-care.jpg",
    alt: tr("The Tools menu with Find cards with missing files, Re-link Moved Files and Backup & Restore"),
  },
];

const Row = ({ f, flip }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.6 }}
    className={`grid gap-8 md:gap-12 items-center ${flip ? "md:grid-cols-[1.35fr_1fr] md:[&>*:first-child]:order-2" : "md:grid-cols-[1fr_1.35fr]"}`}
  >
    <div>
      <p className="flex items-center gap-2 text-sm font-semibold text-primary"><f.icon className="w-4 h-4" /> {f.kicker}</p>
      <h3 className="mt-3 text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight">{f.title}</h3>
      <p className="mt-3 text-muted-foreground leading-relaxed">{f.text}</p>
      <ul className="mt-5 space-y-2">
        {f.points.map(pt => (
          <li key={pt} className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 mt-0.5 text-primary shrink-0" /> {pt}</li>
        ))}
      </ul>
    </div>
    <div className="oc-promo-frame">
      <img src={f.image} alt={f.alt} loading="lazy" className="w-full h-auto rounded-xl" />
    </div>
  </motion.div>
);

export const LandingNewFeatures = () => (
  <section id="whats-new" className="relative py-20 md:py-28 px-6 border-t border-border/30 overflow-hidden" data-testid="landing-new-features">
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-14">
        <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-primary/15 text-primary border border-primary/30">
          <Sparkles className="w-3.5 h-3.5" /> {tr("New in v1.8.0")}
        </span>
        <h2 className="mt-4 text-base md:text-lg font-[Outfit] font-semibold text-muted-foreground">{tr("Less managing. More watching.")}</h2>
      </motion.div>
      <div className="space-y-20 md:space-y-28">
        {FEATURES.map((f, i) => <Row key={f.kicker} f={f} flip={i % 2 === 1} />)}
      </div>
    </div>
  </section>
);
