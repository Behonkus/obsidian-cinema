import { Map as MapIcon } from "lucide-react";
import { VhsBox } from "@/components/store/VhsBox";

// Wire bin of titles nobody has touched in ages (no prices: they're already yours)
export const PreviouslyViewedBin = ({ items, newIds, onPull, onMap }) => (
  <div className="h-full overflow-y-auto px-8 pt-20 pb-10" data-testid="store-bin">
    <div className="flex items-center justify-between mb-6">
      <div className="rv-sign px-8 py-3">
        <p className="rv-logo text-[var(--rv-yellow)] text-xs tracking-[0.3em]">BARGAIN BIN</p>
        <p className="rv-logo text-4xl">PREVIOUSLY VIEWED</p>
      </div>
      <button type="button" onClick={onMap} className="h-10 px-4 rounded-full bg-black/30 hover:bg-black/50 flex items-center gap-1.5 text-sm transition-colors" data-testid="store-bin-map"><MapIcon className="w-4 h-4" />Store map</button>
    </div>
    <div className="flex items-start gap-6 flex-wrap">
      <div className="bg-[var(--rv-red)] px-4 py-3 rotate-[-3deg] shadow-xl max-w-[220px]" data-testid="store-bin-sign">
        <p className="rv-logo text-2xl leading-none">4 FOR FREE!</p>
        <p className="text-xs mt-1">Well, all of them. They're already yours. These haven't been played or opened in over a year.</p>
      </div>
      <div className="rv-bin flex-1 min-w-[300px] rounded-b-2xl p-6 bg-black/20 flex flex-wrap gap-x-2 gap-y-0 justify-center">
        {items.map((m, i) => (
          <div key={m.id} style={{ transform: `rotate(${((i * 37) % 30) - 15}deg) translateY(${(i * 13) % 20}px)` }}>
            <VhsBox movie={m} newIds={newIds} onPull={onPull} width={100} />
          </div>
        ))}
        {!items.length && <p className="text-white/70 py-10 text-center w-full">The bin is empty. You've watched everything recently. Impressive.</p>}
      </div>
    </div>
  </div>
);
