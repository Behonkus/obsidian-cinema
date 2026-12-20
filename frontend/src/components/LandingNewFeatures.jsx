import { motion } from "framer-motion";
import { Library, Search, Sparkles, Check } from "lucide-react";
import { tr } from "@/lib/i18n";

const FEATURES = [
  {
    icon: Library,
    kicker: tr("The Franchise Vault"),
    title: tr("Every series you own. Every part you're missing."),
    text: tr("Obsidian Cinema finds the franchises in your collection and lays them out as fanned-out poster tiles — complete ones get a gold badge, and the parts you don't have yet are shown faded so you know exactly what to look for."),
    points: [tr("Progress ring for every series"), tr("Missing films list across all franchises"), tr("Watch in order, or start a Franchise night in Lobby Mode")],
    image: "/promo/franchise-vault.jpg",
    alt: tr("Franchise Vault showing poster tiles with progress rings and Complete badges"),
  },
  {
    icon: Search,
    kicker: tr("Smart Search"),
    title: tr("Search by what happens, not just the title."),
    text: tr("Switch on Smart and describe what you're in the mood for — \"ocean\", \"heist\", \"fast cars\". It reads synopses, taglines, genres and story tags, understands related words, and puts the best matches first."),
    points: [tr("Works offline, right on your PC"), tr("Knows that cars also means racing and chases"), tr("Typing a title still works as normal")],
    image: "/promo/smart-search.jpg",
    alt: tr("Smart Search results for a described theme"),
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
          <Sparkles className="w-3.5 h-3.5" /> {tr("New in v1.7.9")}
        </span>
        <h2 className="mt-4 text-base md:text-lg font-[Outfit] font-semibold text-muted-foreground">{tr("Less managing. More watching.")}</h2>
      </motion.div>
      <div className="space-y-20 md:space-y-28">
        {FEATURES.map((f, i) => <Row key={f.kicker} f={f} flip={i % 2 === 1} />)}
      </div>
    </div>
  </section>
);
