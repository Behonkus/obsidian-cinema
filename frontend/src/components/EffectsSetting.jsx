import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { getEffectsPref, setEffectsPref, LITE_THRESHOLD, getGlowPref, setGlowPref, getGlowColorPref, setGlowColorPref, FLIP_MODES, getFlipMode, setFlipMode, FLIP_SPEEDS, getFlipSpeed, setFlipSpeed, DENSITIES, useCardDensity, setCardDensity, FLIP_STYLES, getFlipStyle, setFlipStyle } from "@/lib/effects";
import { GlowPreview } from "@/components/GlowPreview";
import { SHELF_MODES, getShelfMode, setShelfMode } from "@/components/JustAddedShelf";
import { tr } from "@/lib/i18n";

const OPTIONS = [
  { id: 'auto', label: tr("Auto"), hint: tr('Full effects, lighter above {n} titles', { n: LITE_THRESHOLD.toLocaleString() }) },
  { id: 'full', label: tr("Full"), hint: tr("Always show tilt, glow and entrance animations") },
  { id: 'lite', label: tr("Lite"), hint: tr("Simple hover only, smoothest on older PCs") },
];

const glowLabel = (v) => (v === 0 ? 'Off' : v < 35 ? 'Subtle' : v < 70 ? tr("Soft") : tr("Vivid"));

const COLOR_OPTIONS = [
  { id: 'poster', label: tr("Poster's colours") },
  { id: 'accent', label: tr("Accent theme colour") },
];

const GlowColorPicker = ({ value, onPick }) => (
  <div className="flex flex-wrap items-center gap-2" data-testid="glow-color-setting">
    <span className="text-xs font-medium text-foreground">{tr("Glow colour")}</span>
    <div className="flex rounded-full border border-border p-0.5 bg-secondary/40 w-fit">
      {COLOR_OPTIONS.map(o => (
        <button key={o.id} type="button" onClick={() => onPick(o.id)} data-testid={`glow-color-${o.id}`}
          className={'px-3 h-7 rounded-full text-xs font-medium transition-colors ' + (value === o.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
          {tr(o.label)}
        </button>
      ))}
    </div>
  </div>
);

const PRESETS = [
  { id: 'cinema', label: tr("Cinema"), glow: 50, color: 'poster' },
  { id: 'neon', label: tr("Neon"), glow: 100, color: 'poster' },
  { id: 'calm', label: tr("Calm"), glow: 25, color: 'accent' },
  { id: 'off', label: tr("Off"), glow: 0 },
];

const presetMatches = (p, glow, color) => (p.id === 'off' ? glow === 0 : p.glow === glow && p.color === color);

const GlowPresets = ({ glow, color, onPick }) => (
  <div className="flex flex-wrap gap-1.5" data-testid="glow-presets">
    {PRESETS.map(p => {
      const on = presetMatches(p, glow, color);
      return (
        <button key={p.id} type="button" onClick={() => onPick(p)} data-testid={`glow-preset-${p.id}`} aria-pressed={on}
          className={'px-3 h-7 rounded-full border text-xs font-medium transition-colors ' + (on ? 'bg-primary border-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/50')}>
          {tr(p.label)}
        </button>
      );
    })}
  </div>
);

const GlowSlider = () => {
  const [glow, setGlow] = useState(getGlowPref);
  const [color, setColor] = useState(getGlowColorPref);
  const pickColor = (v) => { setColor(v); setGlowColorPref(v); };
  const pickPreset = (p) => { change([p.glow]); if (p.color) pickColor(p.color); };
  const change = ([v]) => { setGlow(v); setGlowPref(v); };
  return (
    <div className="pt-2 flex items-center gap-5" data-testid="glow-setting">
    <div className="flex-1 min-w-0 space-y-2">
      <GlowPresets glow={glow} color={color} onPick={pickPreset} />
      <div className="flex items-center justify-between max-w-xs text-xs">
        <span className="font-medium text-foreground">{tr("Poster glow")}</span>
        <span className="text-muted-foreground" data-testid="glow-value">{glowLabel(glow)} · {glow}%</span>
      </div>
      <Slider value={[glow]} onValueChange={change} min={0} max={100} step={5} className="max-w-xs" data-testid="glow-slider" aria-label={tr("Poster glow strength")} />
      <div className="flex justify-between max-w-xs text-[10px] text-muted-foreground"><span>{tr("Off")}</span><span>{tr("Subtle")}</span><span>{tr("Vivid")}</span></div>
      <p className="text-[11px] text-muted-foreground">{color === 'accent' ? tr("How strongly the background, details window and Play button glow in your accent colour.") : tr("How strongly the background takes on the colours of the poster you hover.")}</p>
      <GlowColorPicker value={color} onPick={pickColor} />
    </div>
    <GlowPreview glow={glow} color={color} />
    </div>
  );
};

const ShelfModePicker = () => {
  const [mode, setMode] = useState(getShelfMode);
  const pick = (m) => { setMode(m); setShelfMode(m); };
  return (
    <div className="pt-3 space-y-1" data-testid="shelf-mode-setting">
      <span className="text-xs font-medium text-foreground">{tr("\"New Arrivals\" shelf")}</span>
      <div className="flex rounded-full border border-border p-0.5 bg-secondary/40 w-fit">
        {SHELF_MODES.map(o => (
          <button key={o.id} type="button" onClick={() => pick(o.id)} data-testid={`shelf-mode-${o.id}`}
            className={'px-3 h-7 rounded-full text-xs font-medium transition-colors ' + (mode === o.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
            {tr(o.label)}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">{tr("Your 24 newest titles as DVD and Blu-ray cases: on a shelf above the library, in a drawer on the right edge, or not at all.")}</p>
    </div>
  );
};

const Pills = ({ items, value, onPick, prefix }) => (
  <div className="inline-flex rounded-full border border-border p-0.5 bg-secondary/40">
    {items.map(o => (
      <button key={o.id} type="button" onClick={() => onPick(o.id)}
        className={'px-3 h-6 rounded-full text-[11px] font-medium transition-colors ' + (value === o.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
        data-testid={`${prefix}-${o.id}`}>{tr(o.label)}</button>
    ))}
  </div>
);

const FlipSettings = () => {
  const [mode, setMode] = useState(getFlipMode);
  const [speed, setSpeed] = useState(getFlipSpeed);
  const [style, setStyle] = useState(getFlipStyle);
  return (
    <div className="space-y-1.5 pt-2 border-t border-border/50" data-testid="flip-setting">
      <p className="text-xs font-medium">{tr("Card opening")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Pills items={FLIP_MODES} value={mode} onPick={(v) => { setFlipMode(v); setMode(v); }} prefix="flip-mode" />
        {mode !== 'off' && <Pills items={FLIP_STYLES} value={style} onPick={(v) => { setFlipStyle(v); setStyle(v); }} prefix="flip-style" />}
        {mode !== 'off' && <Pills items={FLIP_SPEEDS} value={speed} onPick={(v) => { setFlipSpeed(v); setSpeed(v); }} prefix="flip-speed" />}
      </div>
      <p className="text-[11px] text-muted-foreground">{tr("Flip turns the poster over into the details window, Zoom-pop grows it out of its poster with a little bounce, Slide-up glides it in from below. Choose when it plays and how fast, or Off for instant opening.")}</p>
    </div>
  );
};

const DensitySetting = () => {
  const d = useCardDensity();
  return (
    <div className="pt-3 space-y-1" data-testid="density-setting">
      <p className="text-xs font-medium">{tr("Movie card size")}</p>
      <Pills items={DENSITIES} value={d} onPick={setCardDensity} prefix="density" />
      <p className="text-[11px] text-muted-foreground">{tr("Compact fits everything in less space. Comfortable gives a wider card with a bigger poster, larger text and more breathing room.")}</p>
    </div>
  );
};

export const EffectsSetting = () => {
  const [pref, setPref] = useState(getEffectsPref);
  const pick = (id) => { setEffectsPref(id); setPref(id); };
  const hint = OPTIONS.find(o => o.id === pref).hint;
  return (
    <Card className="bg-card border-border h-full" data-testid="effects-setting-card">
      <CardHeader className="pb-1 pt-3 px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          {tr("Library Visual Effects")}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="inline-flex rounded-full border border-border p-0.5 bg-secondary/40">
          {OPTIONS.map(o => (
            <button
              key={o.id}
              type="button"
              onClick={() => pick(o.id)}
              className={'px-4 h-7 rounded-full text-xs font-medium transition-colors ' + (pref === o.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
              data-testid={`effects-option-${o.id}`}
            >
              {tr(o.label)}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground" data-testid="effects-hint">{hint}</p>
        </div>
        <GlowSlider />
        <div className="grid sm:grid-cols-2 gap-x-5">
          <ShelfModePicker />
          <DensitySetting />
        </div>
        <FlipSettings />
      </CardContent>
    </Card>
  );
};
