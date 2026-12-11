import { useEffect, useMemo, useState } from "react";
import { Shuffle, Check, Loader2, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makeAutoPoster, POSTER_STYLES } from "@/lib/matchHelper";
import { grabStill, makeStillPoster } from "@/lib/videoStill";

const STYLE_KEY = 'obsidian_cinema_auto_poster_style';
const canReadVideo = () => typeof window !== 'undefined' && !!window.electronAPI?.isElectron?.();

// Look + colour choice shared by the poster editor and Match Helper custom entries
export function useAutoPoster(title, year, filePath) {
  const stillOk = !!filePath && canReadVideo();
  const styles = useMemo(() => (stillOk ? [...POSTER_STYLES, { id: 'still', label: 'Video still' }] : POSTER_STYLES), [stillOk]);
  const [shift, setShift] = useState(0);
  const [style, setStyle] = useState(() => {
    const saved = localStorage.getItem(STYLE_KEY) || 'classic';
    return saved === 'still' && !stillOk ? 'classic' : saved;
  });
  const [tagline, setTagline] = useState('');
  const [still, setStill] = useState({ canvas: null, loading: false, error: null, seq: 0 });
  const pick = (id) => { setStyle(id); localStorage.setItem(STYLE_KEY, id); };

  const grab = () => {
    setStill(s => ({ ...s, loading: true, error: null }));
    grabStill(filePath)
      .then(canvas => setStill(s => ({ canvas, loading: false, error: null, seq: s.seq + 1 })))
      .catch((e) => console.warn('Video still failed:', filePath, e && e.message) || setStill(s => ({ ...s, loading: false, error: "Couldn't read a picture from this video. Some older formats (like AVI) can't be read; try another look." })));
  };
  useEffect(() => {
    if (style === 'still' && stillOk && !still.canvas && !still.loading && !still.error) grab();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, stillOk]);

  const src = useMemo(() => {
    if (style === 'still') return still.canvas ? makeStillPoster(still.canvas, title, year, tagline) : null;
    return makeAutoPoster(title, year, shift, style, tagline);
  }, [title, year, shift, style, tagline, still.canvas]);
  return {
    src, style, styles, pick, tagline, setTagline, still,
    shuffle: () => (style === 'still' ? grab() : setShift(s => (s + 67) % 360)),
    key: style + shift + '-' + still.seq,
  };
}

export const PosterStyleControls = ({ ap }) => {
  const isStill = ap.style === 'still';
  return (
    <>
      <div className="flex flex-wrap gap-1" data-testid="auto-poster-styles">
        {ap.styles.map(st => (
          <button key={st.id} type="button" onClick={() => ap.pick(st.id)}
            className={'h-6 px-2.5 rounded-full text-[11px] border transition-colors inline-flex items-center gap-1 ' + (ap.style === st.id ? 'bg-primary text-primary-foreground border-primary' : 'border-border/70 text-muted-foreground hover:text-foreground hover:border-primary/60')}
            data-testid={`auto-poster-style-${st.id}`}>
            {st.id === 'still' && <Film className="w-3 h-3" />}{st.label}
          </button>
        ))}
      </div>
      {isStill && ap.still.error && <p className="text-[11px] text-amber-300 leading-snug" data-testid="auto-poster-still-error">{ap.still.error}</p>}
      <Input value={ap.tagline} onChange={(e) => ap.setTagline(e.target.value)} maxLength={40} placeholder='Tagline, e.g. "Summer 2004"'
        className="h-8 text-xs" data-testid="auto-poster-tagline-input" />
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-full" onClick={ap.shuffle} disabled={isStill && ap.still.loading} data-testid="auto-poster-shuffle-btn">
        {isStill && ap.still.loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Shuffle className="w-3 h-3" />}
        {isStill ? (ap.still.loading ? 'Finding a still…' : 'Try another still') : 'New colours'}
      </Button>
    </>
  );
};

export const PosterPreview = ({ ap, src, testid }) => (
  src
    ? <img src={src} alt="Auto-made poster" className="w-28 aspect-[2/3] rounded-md object-cover shadow-lg shadow-black/40 oc-chip-in" key={ap.key} data-testid={testid} />
    : (
      <div className="w-28 aspect-[2/3] rounded-md bg-secondary/60 border border-border/60 flex flex-col items-center justify-center gap-2 text-[10px] text-muted-foreground text-center px-2" data-testid={testid + '-loading'}>
        {ap.still.loading ? <Loader2 className="w-5 h-5 animate-spin text-primary" /> : <Film className="w-5 h-5" />}
        {ap.still.loading ? 'Picking a still from the video…' : 'No still yet'}
      </div>
    )
);

// Draws a title poster; shuffle through colour schemes or video stills, then use it
export const AutoPosterMaker = ({ title, year, filePath, onUse }) => {
  const [busy, setBusy] = useState(false);
  const ap = useAutoPoster(title, year, filePath);
  const src = ap.src;
  const use = async () => { setBusy(true); try { await onUse(src); } finally { setBusy(false); } };
  return (
    <div className="flex gap-3 items-start" data-testid="auto-poster-maker">
      <PosterPreview ap={ap} src={src} testid="auto-poster-preview" />
      <div className="flex-1 space-y-2">
        <p className="text-xs text-muted-foreground leading-snug">A poster drawn from the title{year ? ' and year' : ''}{ap.styles.length > POSTER_STYLES.length ? ', or from a still in the video' : ''}. Great for home videos or anything without artwork.</p>
        <PosterStyleControls ap={ap} />
        <Button size="sm" className="h-8 text-xs gap-1.5 w-full" onClick={use} disabled={busy || !src} data-testid="auto-poster-use-btn">
          <Check className="w-3 h-3" /> Use this poster
        </Button>
      </div>
    </div>
  );
};
