import { Popcorn, Star, Sparkles, ShoppingBag, Inbox } from "lucide-react";
import { StoreLogo } from "@/components/store/StoreLogo";

function Spot({ onClick, testid, className = "", children }) {
  return <button type="button" onClick={onClick} className={"rv-map-aisle rounded-lg text-left " + className} data-testid={testid}>{children}</button>;
}

// Top-down floor plan: click an aisle to walk into it
export const StoreMap = ({ aisles, onAisle, onNew, onStaff, onCounter, joke }) => (
  <div className="h-full overflow-y-auto px-6 sm:px-10 pt-14 pb-10" data-testid="store-map">
    <div className="max-w-6xl mx-auto">
      <div className="flex items-end justify-between flex-wrap gap-3 mb-5">
        <div>
          <p className="rv-logo text-[var(--rv-yellow)] text-sm tracking-[0.3em]">STORE DIRECTORY</p>
          <p className="rv-logo text-4xl">Where to, movie lover?</p>
        </div>
        <p className="text-sm text-white/60 max-w-sm">{joke}</p>
      </div>
      <div className="rv-carpet rounded-2xl p-5 border-4 border-[var(--rv-yellow)]/80 shadow-2xl grid gap-4 grid-cols-12">
        <Spot onClick={onNew} testid="store-map-new" className="col-span-12 h-20 bg-[var(--rv-red)] flex items-center justify-between px-5">
          <span className="rv-logo text-2xl flex items-center gap-2"><Sparkles className="w-6 h-6" />NEW RELEASES WALL</span>
          <span className="text-xs text-white/80">Usually all out. Check anyway.</span>
        </Spot>
        <div className="col-span-12 lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {aisles.map((a) => (
            <Spot key={a.id} onClick={() => onAisle(a)} testid={`store-map-aisle-${a.number}`} className="h-28 bg-[var(--rv-blue)] border-2 border-white/15 p-3 flex flex-col justify-between">
              <span className="rv-logo text-[var(--rv-yellow)] text-[11px] tracking-[0.25em]">AISLE {a.number}</span>
              <span className="rv-logo text-lg leading-tight">{a.name}</span>
              <span className="text-[11px] text-white/60">{a.items.length} titles</span>
            </Spot>
          ))}
          {!aisles.length && <p className="col-span-full text-white/70 py-10 text-center" data-testid="store-map-empty">The shelves are bare. Add folders to your library and the aisles fill up.</p>}
        </div>
        <div className="col-span-12 lg:col-span-3 grid gap-3 content-start">
          <Spot onClick={onStaff} testid="store-map-staff" className="h-28 bg-[#f6f1e3] text-[#14205a] p-3 rotate-[-1deg]">
            <span className="rv-marker text-xl flex items-center gap-2"><Star className="w-5 h-5" />Staff Picks</span>
            <span className="text-xs block mt-1">Hand-written. Mostly legible.</span>
          </Spot>
          <Spot onClick={onCounter} testid="store-map-counter" className="h-24 bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] p-3">
            <span className="rv-logo text-lg flex items-center gap-2"><ShoppingBag className="w-5 h-5" />CHECKOUT</span>
            <span className="text-xs block mt-1">Surprise me: Gail picks one</span>
          </Spot>
          <div className="h-16 rounded-lg bg-black/40 border-2 border-dashed border-white/20 p-3 text-xs text-white/60 flex items-center gap-2"><Popcorn className="w-5 h-5 text-[var(--rv-yellow)]" />Candy &amp; popcorn. Display bag from 1997.</div>
          <div className="h-16 rounded-lg bg-black/40 border-2 border-dashed border-white/20 p-3 text-xs text-white/60 flex items-center gap-2"><Inbox className="w-5 h-5 text-[var(--rv-yellow)]" />Return slot. Rewound tapes only.</div>
        </div>
        <div className="col-span-12 flex items-center justify-between text-[11px] text-white/50 pt-1">
          <span>ENTRANCE ↓</span>
          <StoreLogo size="sm" />
        </div>
      </div>
    </div>
  </div>
);
