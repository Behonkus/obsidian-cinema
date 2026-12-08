import { Star, Sparkles, ShoppingBag, Inbox, IdCard, Archive } from "lucide-react";
import { StoreLogo } from "@/components/store/StoreLogo";
import { CandyRack } from "@/components/store/CandyRack";

function Spot({ onClick, testid, className = "", children }) {
  return <button type="button" onClick={onClick} className={"rv-map-aisle rounded-lg text-left " + className} data-testid={testid}>{children}</button>;
}

// Top-down floor plan: click an aisle to walk into it
export const StoreMap = ({ aisles, onAisle, onNew, onBin, binCount, onStaff, onCounter, onReturn, onMember, joke }) => (
  <div className="h-full overflow-y-auto px-6 sm:px-10 pt-16 pb-10" data-testid="store-map">
    <div className="max-w-6xl mx-auto">
      <div className="flex items-end justify-between flex-wrap gap-3 mb-5">
        <div>
          <p className="rv-logo text-[var(--rv-yellow)] text-sm tracking-[0.3em]">STORE DIRECTORY</p>
          <p className="rv-logo text-4xl">Where to, movie lover?</p>
        </div>
        <p className="text-sm text-white/60 max-w-sm">{joke}</p>
      </div>
      <div className="rv-carpet rounded-2xl p-5 border-4 border-[#d9c9a3] shadow-2xl grid gap-4 grid-cols-12">
        <Spot onClick={onNew} testid="store-map-new" className="col-span-12 h-20 rv-wall-yellow text-[var(--rv-blue-deep)] flex items-center justify-between px-5">
          <span className="rv-logo text-2xl flex items-center gap-2"><Sparkles className="w-6 h-6" />NEW RELEASE WALL</span>
          <span className="text-xs font-semibold">Back wall · usually all out · check anyway</span>
        </Spot>
        <div className="col-span-12 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
          {aisles.map((a) => (
            <Spot key={a.id} onClick={() => onAisle(a)} testid={`store-map-aisle-${a.number}`} className="h-24 bg-[#e6d8b4] text-[var(--rv-blue-deep)] border-b-4 border-[#a8946a] p-3 flex flex-col justify-between">
              <span className="rv-logo text-[var(--rv-blue)] text-[11px] tracking-[0.25em]">AISLE {a.number}</span>
              <span className="rv-logo text-lg leading-tight">{a.name}</span>
              <span className="text-[11px] opacity-70">{a.items.length} titles</span>
            </Spot>
          ))}
          <Spot onClick={onBin} testid="store-map-bin" className="col-span-full h-24 rv-bin rounded-b-2xl bg-black/30 p-3 flex items-center justify-between">
            <span className="flex items-center gap-3"><Archive className="w-7 h-7 text-[var(--rv-yellow)]" /><span><span className="rv-logo text-lg block">PREVIOUSLY VIEWED BIN</span><span className="text-xs text-white/70">Titles you haven't touched in over a year</span></span></span>
            <span className="bg-[var(--rv-red)] px-3 py-1 rv-logo text-sm rotate-[-3deg]">{binCount} INSIDE</span>
          </Spot>
          {!aisles.length && <p className="col-span-full text-white/70 py-10 text-center" data-testid="store-map-empty">The shelves are bare. Add folders to your library and the aisles fill up.</p>}
        </div>
        <div className="col-span-12 lg:col-span-4 grid gap-3 content-start">
          <Spot onClick={onStaff} testid="store-map-staff" className="h-20 bg-[#f6f1e3] text-[#14205a] p-3 rotate-[-1deg]">
            <span className="rv-marker text-xl flex items-center gap-2"><Star className="w-5 h-5" />Staff Picks endcap</span>
            <span className="text-xs block mt-1">Hand-written. Mostly legible.</span>
          </Spot>
          <div className="rounded-lg bg-[var(--rv-blue-deep)] border-2 border-[var(--rv-yellow)] p-3 space-y-3">
            <Spot onClick={onCounter} testid="store-map-counter" className="w-full bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] p-3">
              <span className="rv-logo text-lg flex items-center gap-2"><ShoppingBag className="w-5 h-5" />CHECKOUT COUNTER</span>
              <span className="text-xs block mt-0.5">Surprise me: Gail picks a film</span>
            </Spot>
            <div className="flex items-center gap-1 text-[10px] text-white/60"><span className="h-1 flex-1 bg-[repeating-linear-gradient(90deg,#c9ced8_0_10px,transparent_10px_16px)]" />QUEUE HERE<span className="h-1 flex-1 bg-[repeating-linear-gradient(90deg,#c9ced8_0_10px,transparent_10px_16px)]" /></div>
            <CandyRack compact />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Spot onClick={onReturn} testid="store-map-return" className="h-20 bg-black/40 border-2 border-dashed border-white/25 p-3 text-xs flex flex-col justify-between">
              <Inbox className="w-5 h-5 text-[var(--rv-yellow)]" /><span><b>Return slot</b><br />Rewound tapes only</span>
            </Spot>
            <Spot onClick={onMember} testid="store-map-member" className="h-20 bg-black/40 border-2 border-dashed border-white/25 p-3 text-xs flex flex-col justify-between">
              <IdCard className="w-5 h-5 text-[var(--rv-yellow)]" /><span><b>Member services</b><br />Your membership card</span>
            </Spot>
          </div>
        </div>
        <div className="col-span-12 flex items-center justify-between text-[11px] text-white/60 pt-1">
          <span>ENTRANCE ↓</span>
          <StoreLogo size="sm" />
        </div>
      </div>
    </div>
  </div>
);
