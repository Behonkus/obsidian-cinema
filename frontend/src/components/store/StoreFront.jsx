import { Crown, DoorOpen } from "lucide-react";
import { StoreLogo } from "@/components/store/StoreLogo";
import { posterSrc } from "@/components/store/VhsBox";

// Outside the store: the new sign hangs where an older, very familiar one used to be
export const StoreFront = ({ pro, total, peek, onEnter, onUpgrade }) => (
  <div className="h-full overflow-y-auto flex flex-col items-center justify-center px-6 py-14 text-center" data-testid="store-front">
    <div className="relative">
      <div className="absolute -inset-x-10 -inset-y-6 rounded-md border-2 border-dashed border-white/15 -rotate-[4deg] bg-white/[0.03]" aria-hidden="true" />
      <p className="absolute -top-12 right-0 text-[11px] text-white/40 rotate-[-3deg]">(you can still see where the old sign was)</p>
      <StoreLogo size="lg" className="relative shadow-[0_0_60px_rgba(255,209,0,0.35)]" />
    </div>
    <p className="rv-logo text-xl sm:text-2xl mt-10 text-white">Make it a Rewind night.</p>
    <p className="text-white/60 text-sm mt-2 max-w-md">Same location. Same carpet. Same flickering light in aisle 3. Now stocked with your own collection: {total.toLocaleString()} titles.</p>
    <div className="flex gap-2 mt-8 justify-center">
      {peek.slice(0, 7).map((m, i) => (
        <div key={m.id} className="rv-box !w-[78px] !cursor-default" style={{ transform: `rotate(${(i - 3) * 2}deg)`, filter: pro ? 'none' : 'blur(1.5px) brightness(.7)' }}>
          <div className="rv-box-window !h-full !mt-0">{posterSrc(m.poster_path, 'w185') && <img src={posterSrc(m.poster_path, 'w185')} alt="" />}<div className="rv-glare" /></div>
        </div>
      ))}
    </div>
    {pro ? (
      <button type="button" onClick={onEnter} className="rv-logo mt-10 h-16 px-10 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-2xl flex items-center gap-3 hover:scale-105 transition-transform shadow-[0_10px_40px_rgba(255,209,0,0.35)]" data-testid="store-enter-btn">
        <DoorOpen className="w-7 h-7" />WALK IN
      </button>
    ) : (
      <div className="mt-10 flex flex-col items-center gap-3" data-testid="store-locked">
        <div className="bg-[var(--rv-red)] px-6 py-2 rounded-sm rotate-[-2deg] shadow-xl"><p className="rv-logo text-2xl">MEMBERS ONLY</p></div>
        <p className="text-white/70 text-sm max-w-sm">Rewind Video is a Pro feature. Get your membership card to walk the aisles, flip boxes and rent from your own collection.</p>
        <button type="button" onClick={onUpgrade} className="rv-logo h-12 px-7 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-lg flex items-center gap-2 hover:scale-105 transition-transform" data-testid="store-upgrade-btn">
          <Crown className="w-5 h-5" />GET A MEMBERSHIP CARD
        </button>
      </div>
    )}
    <p className="text-[10px] text-white/30 mt-10">Rewind Video is a made-up store and a fond tribute to the neighbourhood video stores of the 80s and 90s.</p>
  </div>
);
