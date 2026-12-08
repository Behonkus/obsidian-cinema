import { motion } from "framer-motion";
import { FolderSync, Library, Sparkles, Check, Store } from "lucide-react";
import packageJson from "../../package.json";

const FEATURES = [
  {
    icon: Store,
    kicker: "Throwback Video Mode",
    title: "Remember Friday night at the video store?",
    text: "One click turns your library into Retro Video: genre aisles, a yellow New Release wall, Staff Picks, an absurd candy counter and that carpet. Pull a case off the shelf, flip it over, and check out to play it. Mind the roaches. They sing.",
    points: ["Stocked with your own films, never anyone else's", "Just for fun: nothing is ever bought or charged", "One click back to your normal library"],
    image: "/promo/video-store.jpg",
    alt: "Retro Video store mode showing a yellow New Release wall of rental cases",
  },
  {
    icon: FolderSync,
    kicker: "Auto-updating library",
    title: "Drop files in. They just appear.",
    text: "Copy a new film into any of your library folders and Obsidian Cinema adds it on its own — posters, cast and ratings included. It also checks every folder each time it opens.",
    points: ["No buttons to press, no folders to re-add", "Titles on disconnected drives are never removed", "Name files like Movie Title (2019).mkv for perfect matches"],
    image: "/promo/auto-update.jpg",
    alt: "Library updating automatically after three new files were dropped into a folder",
  },
  {
    icon: Library,
    kicker: "The Just added shelf",
    title: "Your newest arrivals, on the shelf.",
    text: "Fresh additions stand above your library as DVD and Blu-ray cases. Hover one to slide it out and see the cover — or hit Pick something for me and let the shelf choose tonight's film.",
    points: ["Blu-ray cases for your HD and 4K files", "Fold it away or tuck it into a side drawer", "Favours titles you haven't played yet"],
    image: "/promo/shelf.jpg",
    alt: "Just added shelf showing DVD case spines with one cover slid out",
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
          <Sparkles className="w-3.5 h-3.5" /> New in v{packageJson.version}
        </span>
        <h2 className="mt-4 text-base md:text-lg font-[Outfit] font-semibold text-muted-foreground">Less managing. More watching.</h2>
      </motion.div>
      <div className="space-y-20 md:space-y-28">
        {FEATURES.map((f, i) => <Row key={f.kicker} f={f} flip={i % 2 === 1} />)}
      </div>
    </div>
  </section>
);
