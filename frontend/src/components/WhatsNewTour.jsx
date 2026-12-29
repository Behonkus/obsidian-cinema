import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { tr } from "@/lib/i18n";

const SlideArt = ({ slide }) => {
  const Icon = slide.icon;
  return (
    <div className={`relative h-44 sm:h-52 overflow-hidden bg-gradient-to-br ${slide.tint} via-background to-background`}>
      <motion.div initial={{ scale: 0.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
        className="absolute inset-0 flex items-center justify-center">
        <div className="w-24 h-24 rounded-3xl bg-background/60 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-2xl">
          <Icon className="w-12 h-12 text-foreground" />
        </div>
      </motion.div>
      <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border border-white/10" />
      <div className="absolute -left-6 -top-12 w-36 h-36 rounded-full border border-white/5" />
    </div>
  );
};

export const WhatsNewTour = ({ open, version, slides, onClose, onOpenGuide }) => {
  const [i, setI] = useState(0);
  const slide = slides[i];
  const go = (d) => setI((n) => Math.min(slides.length - 1, Math.max(0, n + d)));

  useEffect(() => { if (open) setI(0); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0 [&>button]:hidden" data-testid="whats-new-tour">
        <DialogTitle className="sr-only">{tr("What's new in v{v}", { v: version })}</DialogTitle>
        <DialogDescription className="sr-only">{tr("A short tour of new features")}</DialogDescription>
        <button onClick={onClose} className="absolute right-3 top-3 z-10 p-1.5 rounded-full bg-background/60 hover:bg-background transition-colors" data-testid="tour-skip-btn" aria-label={tr("Skip tour")}>
          <X className="w-4 h-4" />
        </button>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} data-testid={`tour-slide-${i}`}>
            <SlideArt slide={slide} />
            <div className="px-6 pt-5 pb-2 min-h-[11rem]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-primary font-semibold" data-testid="tour-version">{tr("What's new in v{v}", { v: version }).split("v" + version).map((part, i) => <span key={i}>{i > 0 && <span className="normal-case">v{version}</span>}{part}</span>)}</p>
              <h3 className="text-xl font-bold mt-1" data-testid="tour-slide-title">{tr(slide.title)}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{tr(slide.text)}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {slide.points.map((p) => <span key={p} className="text-xs px-2.5 py-1 rounded-full bg-secondary/60 border border-border">{tr(p)}</span>)}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <div className="flex gap-1.5" data-testid="tour-dots">
            {slides.map((s, n) => (
              <button key={s.title} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} data-testid={`tour-dot-${n}`}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${n === i ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground"}`} />
            ))}
          </div>
          <div className="flex gap-2">
            {i > 0 && <Button size="sm" variant="ghost" onClick={() => go(-1)} data-testid="tour-back-btn"><ChevronLeft className="w-4 h-4" /> {tr("Back")}</Button>}
            {slide.last ? (
              <>
                <Button size="sm" variant="outline" onClick={() => { onOpenGuide(); onClose(); }} data-testid="tour-guide-btn">{tr("Open User Guide")}</Button>
                <Button size="sm" onClick={onClose} data-testid="tour-done-btn">{tr("Let's go")}</Button>
              </>
            ) : (
              <Button size="sm" onClick={() => go(1)} data-testid="tour-next-btn">{tr("Next")} <ChevronRight className="w-4 h-4" /></Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
