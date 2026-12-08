import { Crown, DoorOpen, Clock } from "lucide-react";
import { StoreLogo } from "@/components/store/StoreLogo";
import { posterSrc } from "@/components/store/VhsBox";

const Cling = ({ children, className = "" }) => <div className={"rv-cling px-3 py-2 text-left shadow " + className}>{children}</div>;

function Window({ pro, peek, standee }) {
  return (
    <div className="relative w-full max-w-4xl mt-10 grid grid-cols-[1fr_auto_1fr] gap-5 items-end">
      <div className="rounded-lg border-4 border-[#c9ced8] bg-[#9fc3ff]/10 backdrop-blur-[2px] p-4 h-56 flex items-end justify-center gap-2 overflow-hidden">
        {peek.slice(0, 4).map((m, i) => (
          <div key={m.id} className="rv-box !w-[66px] !cursor-default" style={{ transform: `rotate(${(i - 1.5) * 3}deg)`, filter: pro ? 'none' : 'blur(1.5px) brightness(.7)' }}>
            <div className="rv-box-window !h-full !mt-0">{posterSrc(m.poster_path, 'w185') && <img src={posterSrc(m.poster_path, 'w185')} alt="" />}<div className="rv-glare" /></div>
          </div>
        ))}
      </div>
      <div className="w-48 h-72 rounded-t-lg border-4 border-[#c9ced8] bg-black/30 flex flex-col items-center justify-start p-3 gap-2" data-testid="store-front-door">
        <Cling className="w-full text-center"><p className="rv-logo text-xs">OPEN</p><p className="text-[10px] flex items-center justify-center gap-1"><Clock className="w-3 h-3" />10AM – MIDNIGHT</p><p className="text-[9px]">365 DAYS A YEAR</p></Cling>
        <Cling className="w-full text-center"><p className="text-[10px] font-bold">MEMBERS WELCOME</p><p className="text-[9px]">Nothing here costs a cent. It's your own collection.</p></Cling>
        <p className="mt-auto text-[10px] text-white/50">PUSH</p>
      </div>
      <div className="rounded-lg border-4 border-[#c9ced8] bg-[#9fc3ff]/10 p-4 h-56 flex items-end justify-center overflow-hidden" data-testid="store-standee">
        {standee && (
          <div className="relative flex flex-col items-center">
            <div className="bg-[var(--rv-red)] px-2 py-0.5 rv-logo text-[10px] -rotate-3 mb-1">COMING NEXT MONTH</div>
            <div className="w-28 h-40 rounded-sm overflow-hidden border-4 border-white shadow-xl" style={{ filter: pro ? 'none' : 'blur(1.5px)' }}>
              {posterSrc(standee.poster_path) ? <img src={posterSrc(standee.poster_path)} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-[var(--rv-blue-deep)]" />}
            </div>
            <div className="w-24 h-2 bg-black/40 rounded-full blur-sm" />
          </div>
        )}
      </div>
    </div>
  );
}

// Outside the store: the new sign hangs where an older, very familiar one used to be
export const StoreFront = ({ pro, total, peek, standee, onEnter, onUpgrade }) => (
  <div className="h-full overflow-y-auto flex flex-col items-center px-6 pt-20 pb-10 text-center" data-testid="store-front">
    <div className="relative">
      <div className="absolute -inset-x-10 -inset-y-6 rounded-md border-2 border-dashed border-white/15 -rotate-[4deg] bg-white/[0.03]" aria-hidden="true" />
      <p className="absolute -top-12 right-0 text-[11px] text-white/40 rotate-[-3deg]">(you can still see where the old sign was)</p>
      <StoreLogo size="lg" className="relative shadow-[0_0_60px_rgba(255,209,0,0.35)]" />
    </div>
    <p className="rv-logo text-xl sm:text-2xl mt-10 text-white">Make it a throwback night.</p>
    <p className="text-white/60 text-sm mt-2 max-w-md">Same location. Same carpet. Same flickering light in aisle 3. Now stocked with your own collection: {total.toLocaleString()} titles. Nothing is bought or charged.</p>
    <Window pro={pro} peek={peek} standee={standee} />
    <div className="w-full max-w-4xl flex justify-start -mt-1"><div className="w-24 h-14 bg-[var(--rv-blue-deep)] border-2 border-[var(--rv-yellow)] rounded-t-lg flex items-center justify-center text-[9px] rv-logo text-[var(--rv-yellow)] leading-tight">RETURNS<br />DROP BOX</div></div>
    {pro ? (
      <button type="button" onClick={onEnter} className="rv-logo mt-8 h-16 px-10 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-2xl flex items-center gap-3 hover:scale-105 transition-transform shadow-[0_10px_40px_rgba(255,209,0,0.35)]" data-testid="store-enter-btn">
        <DoorOpen className="w-7 h-7" />WALK IN
      </button>
    ) : (
      <div className="mt-8 flex flex-col items-center gap-3" data-testid="store-locked">
        <div className="bg-[var(--rv-red)] px-6 py-2 rounded-sm rotate-[-2deg] shadow-xl"><p className="rv-logo text-2xl">MEMBERS ONLY</p></div>
        <p className="text-white/70 text-sm max-w-sm">Throwback Video Mode is a Pro feature. Get your membership card to walk the aisles, flip boxes and pick films from your own collection.</p>
        <button type="button" onClick={onUpgrade} className="rv-logo h-12 px-7 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-lg flex items-center gap-2 hover:scale-105 transition-transform" data-testid="store-upgrade-btn">
          <Crown className="w-5 h-5" />GET A MEMBERSHIP CARD
        </button>
      </div>
    )}
    <p className="text-[10px] text-white/30 mt-10">Retro Video is a made-up store and a fond tribute to the neighbourhood video stores of the 80s and 90s.</p>
  </div>
);
