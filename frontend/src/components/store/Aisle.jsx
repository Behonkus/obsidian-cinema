import { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight, Map as MapIcon } from "lucide-react";
import { VhsBox } from "@/components/store/VhsBox";
import { SpookyLayer } from "@/components/store/SpookyLayer";


// One genre aisle: a hanging sign over three shelves you scroll along
export const Aisle = ({ aisle, newIds, onPull, onPrev, onNext, onMap, onSpook }) => {
  const ref = useRef(null);
  const rows = useMemo(() => {
    const n = aisle.items.length <= 16 ? 2 : 3;
    const per = Math.ceil(aisle.items.length / n);
    return Array.from({ length: n }, (_, r) => aisle.items.slice(r * per, (r + 1) * per)).filter((r) => r.length);
  }, [aisle]);
  const scroll = (d) => ref.current && ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative h-full flex flex-col" data-testid={`store-aisle-${aisle.number}`}>
      <div className="flex items-start justify-between px-6 pt-12 shrink-0">
        <button type="button" onClick={onPrev} className="h-10 px-3 rounded-full bg-black/30 hover:bg-black/50 flex items-center gap-1 text-sm transition-colors" data-testid="store-aisle-prev"><ChevronLeft className="w-4 h-4" />Prev aisle</button>
        <div className="rv-sign px-8 py-3 text-center" data-testid="store-aisle-sign">
          <p className="rv-logo text-[var(--rv-yellow)] text-xs tracking-[0.3em]">AISLE {aisle.number}</p>
          <p className="rv-logo text-3xl sm:text-4xl">{aisle.name}</p>
          <p className="text-[11px] text-white/60">{aisle.items.length} titles · A to Z{aisle.horror ? ' · enter at your own risk' : ''}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onMap} className="h-10 px-3 rounded-full bg-black/30 hover:bg-black/50 flex items-center gap-1 text-sm transition-colors" data-testid="store-aisle-map"><MapIcon className="w-4 h-4" />Map</button>
          <button type="button" onClick={onNext} className="h-10 px-3 rounded-full bg-black/30 hover:bg-black/50 flex items-center gap-1 text-sm transition-colors" data-testid="store-aisle-next">Next aisle<ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>
      {aisle.horror && <SpookyLayer items={aisle.items} onSpook={onSpook} />}
      <div className="rv-carpet absolute inset-x-0 bottom-0 h-16 opacity-80 border-t-4 border-[var(--rv-yellow)]/40" aria-hidden="true" />
      <div className="relative flex-1 min-h-0 mt-4 mb-16">
        <button type="button" onClick={() => scroll(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] flex items-center justify-center shadow-xl hover:scale-110 transition-transform" data-testid="store-scroll-left"><ChevronLeft className="w-6 h-6" /></button>
        <button type="button" onClick={() => scroll(1)} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] flex items-center justify-center shadow-xl hover:scale-110 transition-transform" data-testid="store-scroll-right"><ChevronRight className="w-6 h-6" /></button>
        <div ref={ref} className="rv-scroll h-full overflow-x-auto overflow-y-auto pb-6" data-testid="store-shelves">
          <div className="inline-flex flex-col gap-9 min-w-full px-10 pt-2">
            {rows.map((row, r) => (
              <div key={r} className="rv-shelf">
                {row.map((m) => <VhsBox key={m.id} movie={m} newIds={newIds} onPull={onPull} width={108} />)}
                <div className="rv-shelf-strip">{(aisle.name.toUpperCase() + ' · ').repeat(60)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
