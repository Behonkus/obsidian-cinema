import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CANDY, BURSTS, candyImg, basketJoke } from "@/lib/videoStore";

const tilt = (k) => ((k * 37) % 11) - 5;

const Burst = ({ text, k }) => (
  <span className="rv-burst" style={{ transform: `rotate(${tilt(k) * 3}deg)` }}><span>{text}</span></span>
);

// One packet of made-up candy; click to drop it in the basket
const CandyItem = ({ id, k, scale = 1, tipped, wiggle, burst, onGrab }) => {
  const [hop, setHop] = useState(false);
  const c = CANDY[id];
  const grab = () => { setHop(true); setTimeout(() => setHop(false), 550); onGrab && onGrab(id); };
  return (
    <button type="button" onClick={grab} title={c.name}
      className={'rv-candy-item ' + (hop ? 'rv-hop ' : '') + (wiggle ? 'rv-wiggle ' : '')}
      style={{ width: c.w * scale, '--tilt': (tipped ? 78 : tilt(k)) + 'deg', zIndex: 10 - (k % 5) }}
      data-testid={`store-candy-${id}-${k}`}>
      <img src={candyImg(id)} alt={c.name} draggable="false" loading="lazy" />
      {burst && BURSTS[id] && <Burst text={BURSTS[id]} k={k} />}
    </button>
  );
};

const Tier = ({ ids, base, scale, wiggleId, onGrab, tippedAt = -1 }) => (
  <div className="rv-tier">
    <div className="flex items-end justify-center -space-x-5 px-2">
      {ids.map((id, i) => (
        <CandyItem key={i} id={id} k={base + i} scale={scale} tipped={i === tippedAt} wiggle={wiggleId === id && i === 0} burst={i === 0} onGrab={onGrab} />
      ))}
    </div>
    <div className="rv-chrome" />
  </div>
);

export const NeonSnacks = ({ small }) => (
  <p className={'rv-neon rv-logo ' + (small ? 'text-2xl' : 'text-5xl')} data-testid="store-neon-snacks">SN<span className="rv-neon-dim">A</span>CKS!</p>
);

const ClipStrip = ({ k, onGrab, wiggle }) => (
  <div className="rv-sway" style={{ animationDelay: (k * 0.7) + 's' }}>
    <CandyItem id="clip_strip" k={k} scale={1.15} wiggle={wiggle} onGrab={onGrab} />
  </div>
);

const LEFT = [
  ['red_reels', 'red_reels', 'red_reels', 'malt_moons'],
  ['sour_wormz', 'sour_wormz', 'choco_bricks', 'choco_bricks'],
  ['giant_bar', 'malt_moons', 'giant_bar'],
];
const RIGHT = [['popcorn_tub', 'lolli_jar', 'gumball']];

// The leaning candy tower on the left of the counter
export const CandyTower = ({ wiggleId, onGrab }) => (
  <div className="relative w-[330px] shrink-0" data-testid="store-candy-tower">
    <div className="absolute -left-6 top-6 z-20"><ClipStrip k={1} onGrab={onGrab} wiggle={wiggleId === 'clip_strip'} /></div>
    <div className="rv-wire-rack pt-3 pb-1 space-y-3">
      {LEFT.map((row, r) => <Tier key={r} ids={row} base={r * 10} scale={0.78 + r * 0.06} wiggleId={wiggleId} onGrab={onGrab} tippedAt={r === 1 ? 2 : -1} />)}
    </div>
  </div>
);

// The glowing soda fridge, popcorn and jars on the right
export const FridgeCorner = ({ wiggleId, onGrab }) => (
  <div className="relative flex items-end gap-1 shrink-0" data-testid="store-fridge-corner">
    <div className="rv-fridge-glow"><CandyItem id="soda_fridge" k={40} scale={1.1} wiggle={wiggleId === 'soda_fridge'} onGrab={onGrab} /></div>
    <div className="flex flex-col items-center">
      <div className="flex gap-3 mb-1"><ClipStrip k={2} onGrab={onGrab} wiggle={false} /><ClipStrip k={3} onGrab={onGrab} wiggle={false} /></div>
      <div className="rv-counter-top px-2 pt-2">
        <Tier ids={RIGHT[0]} base={50} scale={0.9} wiggleId={wiggleId} onGrab={onGrab} />
      </div>
    </div>
  </div>
);

// The yellow basket that fills up with imaginary snacks
export const Basket = ({ items }) => (
  <div className="relative w-[230px] h-[120px] mx-auto" data-testid="store-basket">
    <div className="absolute inset-x-4 bottom-10 flex flex-wrap-reverse justify-center -space-x-6">
      {items.slice(-9).map((id, i) => (
        <img key={i} src={candyImg(id)} alt="" className="rv-basket-drop w-14 object-contain" style={{ transform: `rotate(${tilt(i) * 4}deg)`, marginBottom: (i % 3) * 6 }} />
      ))}
    </div>
    <div className="rv-basket-body absolute inset-x-2 bottom-0 h-14 flex items-center justify-center">
      <span className="rv-logo text-[11px] text-[var(--rv-blue-deep)]">{items.length ? items.length + ' IMAGINARY SNACK' + (items.length > 1 ? 'S' : '') : 'YOUR BASKET'}</span>
    </div>
    <div className="rv-basket-handle" />
    {items.length > 0 && <span className="absolute -top-1 right-2 rv-logo bg-[var(--rv-red)] text-white rounded-full w-8 h-8 grid place-items-center text-sm shadow-lg" data-testid="store-basket-count">{items.length}</span>}
  </div>
);

// Shared state: basket, jokes and Gail nudging a random snack
export function useCandyCounter() {
  const [basket, setBasket] = useState([]);
  const [wiggleId, setWiggleId] = useState(null);
  const [pitch, setPitch] = useState(null);
  const count = useRef(0);
  useEffect(() => {
    const ids = Object.keys(CANDY);
    let t2;
    const t = setInterval(() => {
      const id = ids[Math.floor(Math.random() * ids.length)];
      setWiggleId(id); setPitch(CANDY[id].pitch);
      t2 = setTimeout(() => { setWiggleId(null); setPitch(null); }, 3200);
    }, 9000);
    return () => { clearInterval(t); clearTimeout(t2); };
  }, []);
  const grab = (id) => {
    count.current += 1;
    setBasket((b) => [...b, id]);
    toast(CANDY[id].name + ' in the basket', { description: basketJoke(count.current) || CANDY[id].joke });
  };
  return { basket, wiggleId, pitch, grab };
}

// Small, decorative candy run along the queue on the store map
export const CandyQueue = () => (
  <div className="pointer-events-none" data-testid="store-candy-rack">
    <NeonSnacks small />
    <div className="flex items-end justify-center -space-x-4 mt-1">
      {['sour_wormz', 'red_reels', 'choco_bricks', 'popcorn_tub', 'malt_moons', 'lolli_jar', 'giant_bar'].map((id, i) => (
        <img key={i} src={candyImg(id)} alt="" className="object-contain drop-shadow-lg" style={{ width: CANDY[id].w * 0.55, transform: `rotate(${tilt(i)}deg)`, zIndex: 10 - i }} />
      ))}
    </div>
    <div className="rv-chrome mt-0.5" />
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
