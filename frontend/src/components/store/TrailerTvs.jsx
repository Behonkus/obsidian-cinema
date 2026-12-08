import { useEffect, useState } from "react";
import { posterSrc } from "@/components/store/VhsBox";

const backdrop = (m) => posterSrc(m.backdrop_path, 'w780') || posterSrc(m.poster_path, 'w500');

function Tv({ items, offset, onPick, i }) {
  const [n, setN] = useState(offset);
  const [fuzz, setFuzz] = useState(false);
  useEffect(() => {
    if (items.length < 2) return undefined;
    const t = setInterval(() => {
      setFuzz(true);
      setTimeout(() => { setN((x) => x + 1); setFuzz(false); }, 260);
    }, 6000 + i * 900);
    return () => clearInterval(t);
  }, [items.length, i]);
  const m = items.length ? items[n % items.length] : null;
  return (
    <button type="button" onClick={() => m && onPick(m)} className="rv-crt w-full text-left group" data-testid={`store-crt-${i}`}>
      <div className="rv-crt-screen aspect-[4/3]">
        {fuzz || !m ? <div className="rv-static absolute inset-0" />
          : backdrop(m) && <img key={m.id} src={backdrop(m)} alt={m.title} className="rv-crt-img absolute inset-0 w-full h-full object-cover" />}
        {m && !fuzz && (
          <>
            <span className="absolute top-1.5 left-2 z-10 rv-mono text-[13px] text-[#7dff7d] drop-shadow">CH {3 + i} ▶ PREVIEW</span>
            <span className="absolute bottom-1.5 inset-x-2 z-10 rv-logo text-[11px] text-white truncate drop-shadow-[0_1px_2px_#000]" data-testid={`store-crt-title-${i}`}>{m.title}</span>
          </>
        )}
      </div>
      <div className="flex justify-between items-center px-1 pt-1">
        <span className="text-[8px] text-white/40 tracking-widest">RETRO-VISION</span>
        <span className="flex gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500" /><span className="w-1.5 h-1.5 rounded-full bg-white/30" /></span>
      </div>
    </button>
  );
}

// A row of old TVs above the wall, flicking through film backdrops like in-store trailers
export const TrailerTvs = ({ items, onPick }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 px-4 max-w-4xl mx-auto" data-testid="store-crt-row">
    {[0, 1, 2, 3].map((i) => <Tv key={i} i={i} items={items} offset={i * 3} onPick={onPick} />)}
  </div>
);
