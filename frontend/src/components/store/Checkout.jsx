import { motion } from "framer-motion";
import { Play, ArrowLeft, ShieldCheck } from "lucide-react";
import { STORE_NAME, receipt } from "@/lib/videoStore";
import { CandyTower, FridgeCorner, Basket, NeonSnacks, CounterSign, useCandyCounter } from "@/components/store/CandyRack";

const Line = ({ l, r }) => <div className="flex justify-between gap-4"><span>{l}</span><span>{r}</span></div>;

function Receipt({ movie, r, snacks }) {
  return (
    <div className="rv-receipt w-[290px] pb-10">
      <div className="rv-receipt-print rv-mono text-[17px] leading-[1.15] px-5 pt-5" data-testid="store-receipt">
        <p className="text-center text-2xl">{STORE_NAME}</p>
        <p className="text-center">STORE #0451 · SAME CARPET SINCE '89</p>
        <p className="text-center">{r.date}  {r.time}</p>
        <p className="my-2">--------------------------------</p>
        <Line l="MEMBER" r={'#' + r.member} />
        <p className="mt-2 uppercase truncate">{movie.title}</p>
        <Line l={'YOUR COPY · ' + r.nights} r="FREE" />
        <Line l={'CANDY (IMAGINARY) x' + snacks} r="FREE" />
        <p className="my-2">--------------------------------</p>
        <Line l="TOTAL" r="$0.00" />
        <p className="text-center">NOTHING CHARGED · EVER</p>
        <p className="mt-3" data-testid="store-due-date">DUE BACK: {r.due} BY MIDNIGHT</p>
        <p>{r.late}</p>
        <p className="text-center mt-3">** BE KIND, PLEASE REWIND **</p>
        <div className="rv-barcode mt-3 mx-6" />
        <p className="text-center text-sm mt-1">THANK YOU. COME AGAIN. PLEASE.</p>
      </div>
    </div>
  );
}

// The checkout counter: candy rack, receipt, then the film plays
export const Checkout = ({ movie, newIds, onPlay, onBack }) => {
  const r = receipt(movie, newIds);
  const candy = useCandyCounter();
  return (
    <motion.div className="absolute inset-0 z-40 overflow-y-auto bg-black/80 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="store-checkout">
      <div className="min-h-full flex flex-col items-center justify-center gap-6 px-6 py-16">
        <CounterSign />
        <NeonSnacks />
        {candy.pitch && <p className="rv-pitch rv-marker bg-white text-[var(--rv-blue-deep)] rounded-2xl px-4 py-2 shadow-xl relative -mb-3" data-testid="store-gail-pitch">Gail: “{candy.pitch}”</p>}
        <div className="flex flex-col xl:flex-row items-center xl:items-end gap-6">
          <div className="text-center lg:text-left max-w-xs">
            <p className="rv-logo text-[var(--rv-yellow)] text-sm tracking-[0.3em]">CHECKOUT</p>
            <p className="rv-logo text-4xl leading-tight mt-1">Will that be all?</p>
            <p className="text-white/60 text-sm mt-2">Gail scans the box, eyes your membership card, and asks if you want candy. Again. (Click any snack. It's all imaginary and free.)</p>
            <p className="mt-3 text-xs rounded-md bg-emerald-500/15 text-emerald-200 border border-emerald-400/30 px-3 py-2 flex gap-2 text-left" data-testid="store-checkout-free-note">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />Just pretend. Nothing is bought, rented or charged. This film is already yours and plays straight from your library.
            </p>
            <div className="flex flex-col gap-2 mt-5">
              <button type="button" onClick={() => onPlay(movie)} className="rv-logo h-14 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-xl flex items-center justify-center gap-2 hover:scale-[1.03] transition-transform shadow-xl" data-testid="store-play-btn"><Play className="w-5 h-5 fill-current" />PLAY IT NOW</button>
              <button type="button" onClick={onBack} className="h-11 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 transition-colors" data-testid="store-checkout-back"><ArrowLeft className="w-4 h-4" />Keep browsing</button>
            </div>
          </div>
          <CandyTower wiggleId={candy.wiggleId} onGrab={candy.grab} />
          <div className="flex flex-col items-center gap-3">
            <Receipt movie={movie} r={r} snacks={candy.basket.length} />
            <Basket items={candy.basket} />
          </div>
          <FridgeCorner wiggleId={candy.wiggleId} onGrab={candy.grab} />
        </div>
      </div>
    </motion.div>
  );
};
