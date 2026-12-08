import { Fragment } from "react";
import { Map as MapIcon } from "lucide-react";
import { VhsBox } from "@/components/store/VhsBox";

const BackToMap = ({ onMap }) => (
  <button type="button" onClick={onMap} className="h-10 px-4 rounded-full bg-black/30 hover:bg-black/50 flex items-center gap-1.5 text-sm transition-colors" data-testid="store-wall-map"><MapIcon className="w-4 h-4" />Store map</button>
);

function AllOut({ i }) {
  return (
    <div className="rv-allout w-[118px] aspect-[0.56] rounded border-2 border-dashed border-white/15 flex items-start justify-center pt-3 shrink-0" data-testid={`store-allout-${i}`}>
      <div className="rv-swing bg-[var(--rv-red)] text-white px-2 py-1.5 rounded-sm text-center shadow-lg">
        <p className="rv-logo text-sm leading-none">ALL OUT</p>
        <p className="text-[9px] leading-tight mt-0.5">Try again<br />Friday</p>
      </div>
    </div>
  );
}

// The new releases wall, with the classic empty "ALL OUT" slots
export const NewReleasesWall = ({ items, newIds, onPull, onMap }) => (
  <div className="h-full overflow-y-auto px-8 pt-20 pb-10" data-testid="store-new-wall">
    <div className="flex items-center justify-between mb-6">
      <div className="rv-sign px-8 py-3"><p className="rv-logo text-[var(--rv-yellow)] text-xs tracking-[0.3em]">THE WALL</p><p className="rv-logo text-4xl">NEW RELEASES</p></div>
      <BackToMap onMap={onMap} />
    </div>
    <div className="rounded-xl bg-[var(--rv-red)]/90 p-6 flex flex-wrap gap-5 justify-center shadow-2xl border-4 border-[var(--rv-yellow)]">
      {items.map((m, i) => (
        <Fragment key={m.id}>
          {i > 0 && i % 4 === 0 && <AllOut i={i} />}
          <VhsBox movie={m} newIds={newIds} onPull={onPull} width={118} />
        </Fragment>
      ))}
      {!items.length && <p className="text-white/80 py-10">Nothing new this week. Kevin forgot to order.</p>}
    </div>
  </div>
);

// Staff picks endcap with hand-written cards
export const StaffPicks = ({ picks, newIds, onPull, onMap }) => (
  <div className="h-full overflow-y-auto px-8 pt-20 pb-10" data-testid="store-staff-picks">
    <div className="flex items-center justify-between mb-6">
      <div className="rv-sign px-8 py-3"><p className="rv-marker text-[var(--rv-yellow)] text-lg">we love these!</p><p className="rv-logo text-4xl">STAFF PICKS</p></div>
      <BackToMap onMap={onMap} />
    </div>
    <div className="grid gap-8 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
      {picks.map((p, i) => (
        <div key={p.movie.id} className="flex flex-col items-center gap-3" data-testid={`store-staff-pick-${i}`}>
          <VhsBox movie={p.movie} newIds={newIds} onPull={onPull} width={130} />
          <div className="bg-[#fffbe8] text-[#1b2a6b] w-48 p-3 shadow-xl" style={{ transform: `rotate(${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg)`, backgroundImage: 'repeating-linear-gradient(transparent 0 19px, rgba(30,80,200,.18) 19px 20px)' }}>
            <p className="rv-marker text-[15px] leading-[20px]">"{p.note}"</p>
            <p className="rv-marker text-xs text-[var(--rv-red)] mt-1">— {p.staff}</p>
          </div>
        </div>
      ))}
      {!picks.length && <p className="col-span-full text-white/70 py-10 text-center">The staff haven't picked anything yet. Rod is "still thinking."</p>}
    </div>
  </div>
);
