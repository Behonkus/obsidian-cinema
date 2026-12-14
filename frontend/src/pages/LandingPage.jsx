import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Film,
  HardDrive,
  FolderOpen,
  Shield,
  Crown,
  Check,
  Monitor,
  Download,
  Zap,
  BarChart3,
  Palette,
  Search,
  ArrowRight,
  ChevronRight,
  Star,
  Play,
  Grid3X3,
  SortAsc,
  Sparkles,
  Heart,
  FolderArchive,
  Users,
  Lock,
  Quote,
  Key,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { LandingFaq } from "@/components/LandingFaq";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { LandingNewFeatures } from "@/components/LandingNewFeatures";

const FEATURES = [
  {
    icon: HardDrive,
    title: "Scan Any Drive",
    desc: "Point it at the movie files you already own — local drives, network shares, USB — and it finds every one automatically.",
  },
  {
    icon: Film,
    title: "TMDB Posters & Cast",
    desc: "Dresses your own files with high-quality posters, ratings, release years, genres, and full cast data from The Movie Database.",
  },
  {
    icon: Play,
    title: "One-Click Playback",
    desc: "Play any file from your collection in your favourite media player with one click.",
  },
  {
    icon: Sparkles,
    title: "AI Recommendations",
    desc: "Rediscover what you already own — AI picks titles from your own library based on what you watch and browse.",
  },
  {
    icon: Heart,
    title: "Favorites & Collections",
    desc: "Star favourites from your collection and group your files into custom collections.",
  },
  {
    icon: SortAsc,
    title: "Smart Search & Filters",
    desc: "Describe a film (\"shark\", \"fast cars\") and Smart Search finds it by its story. Plus 13 sort options and quick filters.",
  },
  {
    icon: BarChart3,
    title: "Library Stats & Insights",
    desc: "Animated charts by decade and rating, franchise progress, Binge Clock, cast insights, collection health and more.",
  },
  {
    icon: Palette,
    title: "Themes & Custom Colors",
    desc: "31 built-in themes plus a custom color picker, card flips, poster glow and Lobby Mode effects — your style.",
  },
  {
    icon: FolderArchive,
    title: "Backup & Restore",
    desc: "Export your entire library to a file and restore it anytime. Never lose your collection data.",
  },
  {
    icon: Grid3X3,
    title: "Franchise Vault",
    desc: "See every movie series you own, which parts you're missing, and watch them in order.",
  },
  {
    icon: Search,
    title: "Poster Editor & Maker",
    desc: "Search TMDB, paste a URL, pick a local image, auto-make a styled poster, or grab a still from the video itself.",
  },
  {
    icon: Lock,
    title: "Machine-Locked Licenses",
    desc: "Each Pro license is bound to one device for security. Auto-updates keep you on the latest version.",
  },
];

const FREE_LIMITS = [
  "Organize up to 500 of your own files",
  "Up to 3 collections",
  "All core features",
  "TMDB posters & metadata",
  "Library stats & charts",
];
const PRO_PERKS = [
  "No limit on library size or collections",
  "AI-powered recommendations",
  "Full backup & restore",
  "Priority support",
  "Early access to new features",
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};


function TmdbSetupSection() {
  const [open, setOpen] = useState(false);
  const steps = [
    { num: "1", text: <>Go to <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">themoviedb.org</a> and create a free account.</> },
    { num: "2", text: <>After logging in, navigate to <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Settings &gt; API</a>.</> },
    { num: "3", text: 'Click "Create" or "Request an API Key" and select "Developer".' },
    { num: "4", text: "Accept the terms of use." },
    { num: "5", lines: [
      "Fill in the required fields:",
      { label: "Application Name", value: "Personal Movie Library" },
      { label: "Application URL", value: "N/A" },
      { label: "Application Summary", value: "Personal app for my movie collection." },
    ]},
    { num: "6", text: 'Copy the "API Key (v3 auth)" and paste it into Obsidian Cinema\'s Settings page.' },
  ];

  return (
    <section className="py-16 md:py-20 px-6 border-t border-border/30" data-testid="tmdb-setup-section">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="text-center mb-8"
        >
          <h2 className="text-base md:text-lg font-[Outfit] font-semibold text-primary mb-2">
            Quick setup
          </h2>
          <p className="text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight">
            Get your free TMDB API key
          </p>
          <p className="text-sm text-muted-foreground mt-3 max-w-lg mx-auto">
            Obsidian Cinema uses The Movie Database (TMDB) to fetch posters, ratings, and cast data for the files in your collection. Getting a key takes less than 2 minutes — it's completely free with no credit card required.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-card border border-border rounded-xl overflow-hidden"
        >
          <button
            onClick={() => setOpen(!open)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-secondary/30 transition-colors"
            data-testid="tmdb-landing-guide-toggle"
          >
            <span className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Key className="w-4 h-4 text-primary" />
              </div>
              <span className="font-[Outfit] font-semibold text-foreground">Step-by-step TMDB setup guide</span>
            </span>
            <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="px-5 pb-5 pt-1 border-t border-border/40 space-y-4" data-testid="tmdb-landing-guide-content">
              {steps.map((s) => (
                <div key={s.num} className="flex gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 text-primary text-sm font-bold flex items-center justify-center mt-0.5">{s.num}</span>
                  <div className="text-sm text-muted-foreground pt-1">
                    {s.text && <span>{s.text}</span>}
                    {s.lines && (
                      <>
                        <span>{s.lines[0]}</span>
                        <div className="mt-2 space-y-1.5 bg-secondary/40 rounded-lg px-3 py-2.5 border border-border/30">
                          {s.lines.slice(1).map((item, idx) => (
                            <div key={idx} className="flex flex-col sm:flex-row sm:gap-2">
                              <span className="text-foreground font-medium whitespace-nowrap">{item.label}:</span>
                              <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs font-mono">{item.value}</code>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-2 pl-10">
                <a
                  href="https://www.themoviedb.org/signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Create your TMDB account
                </a>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}


export default function LandingPage() {
  // Show the newest published desktop version, never an unreleased draft
  const [publicVersion, setPublicVersion] = useState(null);
  useEffect(() => {
    axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/latest-version`).then((r) => setPublicVersion(r.data.version)).catch(() => {});
  }, []);
  const navigate = useNavigate();

  const handleLogin = () => {
    const origin = window.location.origin;
    const displayOrigin = origin.replace("://www.", "://");
    const redirectUrl = displayOrigin + "/";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" data-testid="landing-page">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/40">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Film className="w-4 h-4 text-primary" />
            </div>
            <span className="font-[Outfit] font-semibold text-lg tracking-tight">
              Obsidian Cinema
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"
              data-testid="nav-features-link"
            >
              Features
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
              className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"
              data-testid="nav-pricing-link"
            >
              Pricing
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })}
              className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"
              data-testid="nav-faq-link"
            >
              FAQ
            </Button>
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex text-muted-foreground hover:text-foreground" data-testid="nav-guide-link">
              <a href="/Obsidian-Cinema-User-Guide.pdf" target="_blank" rel="noopener noreferrer">User Guide</a>
            </Button>
            <Button size="sm" onClick={handleLogin} data-testid="nav-signin-btn">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 px-6">
        <div className="hero-glow-bg" />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/[0.06] blur-[120px]" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-xs font-medium text-primary mb-6">
            <Monitor className="w-3.5 h-3.5" />
            Windows Desktop App{publicVersion ? <> &middot; v{publicVersion}</> : null}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-[Outfit] font-extrabold tracking-tight leading-[1.1]">
            Your movie collection,
            <br />
            <span className="text-primary">beautifully organized.</span>
          </h1>

          <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Stop scrolling endless walls of files in Windows Explorer. Obsidian Cinema turns the movie files you already own — on your local and network drives — into a beautiful, immersive library with posters, cast and ratings, and plays any of them with one click.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
            <Button
              size="lg"
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground gap-2 h-12 px-8 text-base"
              onClick={handleLogin}
              data-testid="hero-get-started-btn"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto gap-2 h-12 px-8 text-base border-border/60"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              data-testid="hero-see-features-btn"
            >
              See Features
            </Button>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Bring your own files — Obsidian Cinema manages and plays your collection; it does not supply any movies. Free plan organizes up to 500 of your own files. No credit card required.
          </p>
        </motion.div>

      </section>

      <BeforeAfterSlider />

      {/* ── Features ── */}
      <LandingNewFeatures />

      <section id="features" className="relative py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-14"
          >
            <h2 className="text-base md:text-lg font-[Outfit] font-semibold text-primary mb-2">
              Everything you need
            </h2>
            <p className="text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight">
              A powerful manager for the movies you own
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {FEATURES.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="group relative rounded-xl border border-border/50 bg-card/60 p-6 hover:border-primary/30 transition-colors duration-300"
                data-testid={`feature-card-${f.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-[Outfit] font-semibold text-foreground mb-1.5">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <ScreenshotGallery />

      {/* ── How It Works ── */}
      <section className="py-20 md:py-28 px-6 border-t border-border/30">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-14"
          >
            <h2 className="text-base md:text-lg font-[Outfit] font-semibold text-primary mb-2">
              Get started in minutes
            </h2>
            <p className="text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight">
              Three steps to your perfect library
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Download,
                title: "Download & Install",
                desc: "Create an account, grab the Windows installer, and launch Obsidian Cinema.",
              },
              {
                step: "02",
                icon: FolderOpen,
                title: "Point to Your Drives",
                desc: "Add the folders where your own movie files live — local folders, network shares, or USB drives.",
              },
              {
                step: "03",
                icon: Grid3X3,
                title: "Browse, Play & Discover",
                desc: "Your files turn into a poster wall automatically. Play with one click, star favourites and track your stats.",
              },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.45 }}
                className="text-center"
              >
                <div className="relative w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
                  <s.icon className="w-6 h-6 text-primary" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {s.step}
                  </span>
                </div>
                <h3 className="font-[Outfit] font-semibold text-foreground mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TMDB Setup Guide ── */}
      <TmdbSetupSection />

      {/* ── Pricing ── */}
      <section id="pricing" className="py-20 md:py-28 px-6 border-t border-border/30">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-14"
          >
            <h2 className="text-base md:text-lg font-[Outfit] font-semibold text-primary mb-2">
              Simple pricing
            </h2>
            <p className="text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight">
              Free forever. Pro when you need it.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Free */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-xl border border-border/50 bg-card/60 p-6"
              data-testid="pricing-free-card"
            >
              <h3 className="font-[Outfit] font-semibold text-lg mb-1">Free</h3>
              <p className="text-3xl font-[Outfit] font-bold">
                $0
                <span className="text-sm font-normal text-muted-foreground ml-1">forever</span>
              </p>
              <ul className="mt-6 space-y-3">
                {FREE_LIMITS.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-green-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="w-full mt-6"
                onClick={handleLogin}
                data-testid="pricing-free-btn"
              >
                Get Started
              </Button>
            </motion.div>

            {/* Pro */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="relative rounded-xl border-2 border-primary/40 bg-card/80 p-6"
              data-testid="pricing-pro-card"
            >
              <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                Most Popular
              </div>
              <div className="flex items-center gap-2 mb-1">
                <Crown className="w-5 h-5 text-amber-400" />
                <h3 className="font-[Outfit] font-semibold text-lg">Pro</h3>
              </div>
              <p className="text-3xl font-[Outfit] font-bold">
                $25
                <span className="text-sm font-normal text-muted-foreground ml-1">one-time</span>
              </p>
              <ul className="mt-6 space-y-3">
                {PRO_PERKS.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={handleLogin}
                data-testid="pricing-pro-btn"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Pro
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      <LandingFaq />

      {/* ── CTA ── */}
      <section className="py-20 md:py-28 px-6 border-t border-border/30">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="text-2xl sm:text-3xl font-[Outfit] font-bold tracking-tight mb-4">
            Ready to give your movie collection the home it deserves?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of collectors who manage and play their own self-hosted movie files with Obsidian Cinema — free to start, takes less than a minute.
          </p>
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 h-12 px-10 text-base"
            onClick={handleLogin}
            data-testid="cta-get-started-btn"
          >
            Get Started Free
            <ChevronRight className="w-4 h-4" />
          </Button>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/30 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-primary" />
            <span className="font-[Outfit] font-semibold text-sm">Obsidian Cinema</span>
          </div>
          <a href="/Obsidian-Cinema-User-Guide.pdf" download className="text-xs text-muted-foreground hover:text-primary transition-colors" data-testid="footer-guide-download">
            Download the User Guide (PDF)
          </a>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Obsidian Cinema. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
