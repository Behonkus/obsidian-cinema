import { Play, Pause, Shuffle, Tv } from "lucide-react";
import { tr } from "@/lib/i18n";

export const SPEEDS = [6, 10, 15];
const SPEED_KEY = 'obsidian_cinema_slideshow_speed';
export const getSlideshowSpeed = () => { const v = Number(localStorage.getItem(SPEED_KEY)); return SPEEDS.includes(v) ? v : 10; };
export const setSlideshowSpeed = (v) => localStorage.setItem(SPEED_KEY, String(v));

export const SlideshowControls = ({ playing, onPlay, shuffle, onShuffle, speed, onSpeed, onLobby, className = '' }) => (
  <div className={'flex items-center gap-2 rounded-full bg-white/10 border border-white/10 p-1 ' + className} data-testid="slideshow-controls">
    <button type="button" onClick={onPlay} aria-label={playing ? tr("Pause slideshow") : tr("Play slideshow")}
      className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:brightness-110 transition-[filter]" data-testid="slideshow-play-btn">
      {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      {playing ? tr("Pause") : tr("Slideshow")}
    </button>
    <button type="button" onClick={onShuffle} aria-pressed={shuffle} aria-label={tr("Shuffle")}
      className={'h-8 w-8 flex items-center justify-center rounded-full transition-colors ' + (shuffle ? 'bg-white text-black' : 'text-white/70 hover:text-white hover:bg-white/10')} data-testid="slideshow-shuffle-btn">
      <Shuffle className="w-3.5 h-3.5" />
    </button>
    <div className="flex items-center" role="group" aria-label={tr("Seconds per poster")}>
      {SPEEDS.map(s => (
        <button key={s} type="button" onClick={() => onSpeed(s)} aria-pressed={speed === s}
          className={'h-8 px-2.5 rounded-full text-xs font-medium transition-colors ' + (speed === s ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white')} data-testid={`slideshow-speed-${s}`}>
          {tr('{n}s', { n: s })}
        </button>
      ))}
    </div>
    <button type="button" onClick={onLobby} title={tr("Full-screen Lobby Mode")}
      className="flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors" data-testid="lobby-mode-btn">
      <Tv className="w-3.5 h-3.5" /> {tr("Lobby Mode")}
    </button>
  </div>
);
