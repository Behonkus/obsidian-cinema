import { useMemo, useState } from "react";
import { Shuffle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makeAutoPoster, POSTER_STYLES } from "@/lib/matchHelper";

const STYLE_KEY = 'obsidian_cinema_auto_poster_style';

// Look + colour choice shared by the poster editor and Match Helper custom entries
export function useAutoPoster(title, year) {
  const [shift, setShift] = useState(0);
  const [style, setStyle] = useState(() => localStorage.getItem(STYLE_KEY) || 'classic');
  const [tagline, setTagline] = useState('');
  const pick = (id) => { setStyle(id); localStorage.setItem(STYLE_KEY, id); };
  const src = useMemo(() => makeAutoPoster(title, year, shift, style, tagline), [title, year, shift, style, tagline]);
  return { src, style, pick, tagline, setTagline, shuffle: () => setShift(s => (s + 67) % 360), key: style + shift };
}

export const PosterStyleControls = ({ ap }) => (
  <>
    <div className="flex flex-wrap gap-1" data-testid="auto-poster-styles">
      {POSTER_STYLES.map(st => (
        <button key={st.id} type="button" onClick={() => ap.pick(st.id)}
          className={'h-6 px-2.5 rounded-full text-[11px] border transition-colors ' + (ap.style === st.id ? 'bg-primary text-primary-foreground border-primary' : 'border-border/70 text-muted-foreground hover:text-foreground hover:border-primary/60')}
          data-testid={`auto-poster-style-${st.id}`}>
          {st.label}
        </button>
      ))}
    </div>
    <Input value={ap.tagline} onChange={(e) => ap.setTagline(e.target.value)} maxLength={40} placeholder='Tagline, e.g. "Summer 2004"'
      className="h-8 text-xs" data-testid="auto-poster-tagline-input" />
    <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-full" onClick={ap.shuffle} data-testid="auto-poster-shuffle-btn">
      <Shuffle className="w-3 h-3" /> New colours
    </Button>
  </>
);

// Draws a title poster; shuffle through colour schemes, then use it
export const AutoPosterMaker = ({ title, year, onUse }) => {
  const [busy, setBusy] = useState(false);
  const ap = useAutoPoster(title, year);
  const src = ap.src;
  const use = async () => { setBusy(true); try { await onUse(src); } finally { setBusy(false); } };
  return (
    <div className="flex gap-3 items-start" data-testid="auto-poster-maker">
      <img src={src} alt="Auto-made poster" className="w-28 aspect-[2/3] rounded-md object-cover shadow-lg shadow-black/40 oc-chip-in" key={ap.key} data-testid="auto-poster-preview" />
      <div className="flex-1 space-y-2">
        <p className="text-xs text-muted-foreground leading-snug">A poster drawn from the title{year ? ' and year' : ''}. Great for home videos or anything without artwork.</p>
        <PosterStyleControls ap={ap} />
        <Button size="sm" className="h-8 text-xs gap-1.5 w-full" onClick={use} disabled={busy} data-testid="auto-poster-use-btn">
          <Check className="w-3 h-3" /> Use this poster
        </Button>
      </div>
    </div>
  );
};
