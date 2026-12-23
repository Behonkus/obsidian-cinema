import { useEffect, useMemo, useState } from "react";
import { Shuffle, Check, Loader2, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makeAutoPoster, POSTER_STYLES } from "@/lib/matchHelper";
import { grabStrip, stillThumb, makeStillPoster } from "@/lib/videoStill";
import { tr } from "@/lib/i18n";

const STYLE_KEY = 'obsidian_cinema_auto_poster_style';
const canReadVideo = () => typeof window !== 'undefined' && !!window.electronAPI?.isElectron?.();

// Look + colour choice shared by the poster editor and Match Helper custom entries
export function useAutoPoster(title, year, filePath) {
  const stillOk = !!filePath && canReadVideo();
  const styles = useMemo(() => (stillOk ? [...POSTER_STYLES, { id: 'still', label: tr("Video still") }] : POSTER_STYLES), [stillOk]);
  const [shift, setShift] = useState(0);
  const [style, setStyle] = useState(() => {
    const saved = localStorage.getItem(STYLE_KEY) || 'classic';
    return saved === 'still' && !stillOk ? 'classic' : saved;
  });
  const [tagline, setTagline] = useState('');
  const [still, setStill] = useState({ frames: [], sel: 0, loading: false, error: null, seq: 0 });
  const pick = (id) => { setStyle(id); localStorage.setItem(STYLE_KEY, id); };

  const grab = () => {
    setStill(s => ({ frames: [], sel: 0, loading: true, error: null, seq: s.seq + 1 }));
    grabStrip(filePath, 6, (canvas) => setStill(s => ({ ...s, frames: [...s.frames, { canvas, thumb: stillThumb(canvas) }] })))
      .then(() => setStill(s => ({ ...s, loading: false })))
      .catch((e) => console.warn('Video still failed:', filePath, e && e.message) || setStill(s => ({ ...s, loading: false, error: s.frames.length ? null : tr("Couldn't read a picture from this video. Some older formats (like AVI) can't be read; try another look.") })));
  };
  const choose = (i) => setStill(s => ({ ...s, sel: i }));
  useEffect(() => {
    if (style === 'still' && stillOk && !still.frames.length && !still.loading && !still.error) grab();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, stillOk]);

  const chosen = still.frames[still.sel]?.canvas;
  const src = useMemo(() => {
    if (style === 'still') return chosen ? makeStillPoster(chosen, title, year, tagline) : null;
    return makeAutoPoster(title, year, shift, style, tagline);
  }, [title, year, shift, style, tagline, chosen]);
  return {
    src, style, styles, pick, tagline, setTagline, still, choose,
    shuffle: () => (style === 'still' ? grab() : setShift(s => (s + 67) % 360)),
    key: style + shift + '-' + still.seq + '-' + still.sel,
  };
}

const StillStrip = ({ ap }) => {
  const { frames, sel, loading } = ap.still;
  if (!frames.length && !loading) return null;
  return (
    <div className="grid grid-cols-3 gap-1" data-testid="still-strip">
      {Array.from({ length: 6 }, (_, i) => frames[i] ? (
        <button key={ap.still.seq + '-' + i} type="button" onClick={() => ap.choose(i)} title={`Use still ${i + 1}`}
          className={'relative aspect-video rounded overflow-hidden border-2 transition-[border-color,transform] duration-150 hover:scale-[1.04] oc-chip-in ' + (sel === i ? 'border-primary' : 'border-transparent opacity-80 hover:opacity-100')}
          data-testid={`still-strip-item-${i}`} aria-pressed={sel === i}>
          <img src={frames[i].thumb} alt={`Still ${i + 1}`} className="w-full h-full object-cover" />
          {sel === i && <span className="absolute top-0.5 right-0.5 bg-primary text-primary-foreground rounded-full p-0.5"><Check className="w-2 h-2" /></span>}
        </button>
      ) : (
        <div key={'ph' + i} className="aspect-video rounded bg-secondary/60 animate-pulse" data-testid={`still-strip-placeholder-${i}`} />
      ))}
    </div>
  );
};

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
      {isStill && <StillStrip ap={ap} />}
      {isStill && ap.still.error && <p className="text-[11px] text-amber-300 leading-snug" data-testid="auto-poster-still-error">{ap.still.error}</p>}
      <Input value={ap.tagline} onChange={(e) => ap.setTagline(e.target.value)} maxLength={40} placeholder={tr('Tagline, e.g. "{ex}"', { ex: tr("Summer 2004") })}
        className="h-8 text-xs" data-testid="auto-poster-tagline-input" />
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-full" onClick={ap.shuffle} disabled={isStill && ap.still.loading} data-testid="auto-poster-shuffle-btn">
        {isStill && ap.still.loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Shuffle className="w-3 h-3" />}
        {isStill ? (ap.still.loading ? tr("Finding stills… {a}/6", { a: ap.still.frames.length }) : tr("New set of stills")) : tr("New colours")}
      </Button>
    </>
  );
};

export const PosterPreview = ({ ap, src, testid }) => (
  src
    ? <img src={src} alt={tr("Auto-made poster")} className="w-28 aspect-[2/3] rounded-md object-cover shadow-lg shadow-black/40 oc-chip-in" key={ap.key} data-testid={testid} />
    : (
      <div className="w-28 aspect-[2/3] rounded-md bg-secondary/60 border border-border/60 flex flex-col items-center justify-center gap-2 text-[10px] text-muted-foreground text-center px-2" data-testid={testid + '-loading'}>
        {ap.still.loading ? <Loader2 className="w-5 h-5 animate-spin text-primary" /> : <Film className="w-5 h-5" />}
        {ap.still.loading ? tr("Picking a still from the video…") : tr("No still yet")}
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
        <p className="text-xs text-muted-foreground leading-snug">{ap.styles.length > POSTER_STYLES.length ? tr("A poster drawn from the title and year, or from a still in the video (pick one of six). Great for home videos or anything without artwork.") : tr("A poster drawn from the title and year. Great for home videos or anything without artwork.")}</p>
        <PosterStyleControls ap={ap} />
        <Button size="sm" className="h-8 text-xs gap-1.5 w-full" onClick={use} disabled={busy || !src} data-testid="auto-poster-use-btn">
          <Check className="w-3 h-3" /> {tr("Use this poster")}
        </Button>
      </div>
    </div>
  );
};
