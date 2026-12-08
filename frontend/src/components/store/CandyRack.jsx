import { toast } from "sonner";
import { CANDY, candyJoke } from "@/lib/videoStore";

// Theatre-style candy and microwave popcorn by the counter
export const CandyRack = ({ compact }) => (
  <div className={"rounded-lg bg-[#d9c9a3] p-3 shadow-xl border-b-8 border-[#a8946a] " + (compact ? "" : "w-[300px]")} data-testid="store-candy-rack">
    <p className="rv-logo text-[11px] text-[var(--rv-blue-deep)] tracking-[0.2em] mb-2">CANDY · POPCORN · SODA</p>
    <div className="flex flex-wrap gap-2 justify-center">
      {CANDY.map((c, i) => (
        <button key={c.name} type="button" onClick={() => toast(candyJoke(c))} className="rv-candy flex items-center justify-center text-center p-1"
          style={{ background: c.color }} data-testid={`store-candy-${i}`}>
          <span className="rv-logo text-[9px] leading-tight" style={{ color: c.accent }}>{c.name}</span>
        </button>
      ))}
    </div>
    <div className="flex items-end justify-center gap-3 mt-3">
      <div className="rv-basket w-20 h-9 flex items-end justify-center pb-1"><span className="text-[8px] font-bold text-[var(--rv-blue-deep)]">BASKETS</span></div>
      <div className="w-16 h-12 rounded-sm bg-white flex flex-col items-center justify-center shadow" ><span className="rv-logo text-[9px] text-[var(--rv-red)]">MICROWAVE</span><span className="rv-logo text-[10px] text-[var(--rv-blue-deep)]">POPCORN</span></div>
      <div className="w-10 h-14 rounded-sm bg-[#8fd3ff]/70 border-2 border-white/60 flex items-center justify-center text-[8px] font-bold text-[var(--rv-blue-deep)]">COLD SODA</div>
    </div>
  </div>
);

// The big blue sign that hangs behind the counter
export const CounterSign = () => (
  <div className="rv-sign grid grid-cols-4 gap-1 p-1.5 w-full max-w-3xl" data-testid="store-counter-sign">
    {[['COMING SOON', 'Whatever you add next'], ['NEWLY ARRIVED', 'Check the yellow wall'], ['RENTAL INFO', 'Always free · your own copies'], ['THIS WEEK', 'Ask about Staff Picks']].map(([t, s]) => (
      <div key={t} className="bg-black px-2 py-1.5 text-center">
        <p className="rv-logo text-[11px] text-orange-400">{t}</p>
        <p className="text-[10px] text-white/90 leading-tight">{s}</p>
      </div>
    ))}
  </div>
);
