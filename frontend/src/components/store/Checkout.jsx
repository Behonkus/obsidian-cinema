import { motion } from "framer-motion";
import { Play, ArrowLeft } from "lucide-react";
import { STORE_NAME, receipt } from "@/lib/videoStore";

const Line = ({ l, r }) => <div className="flex justify-between gap-4"><span>{l}</span><span>{r}</span></div>;

// The checkout counter: print a receipt, then the film plays
export const Checkout = ({ movie, newIds, onPlay, onBack }) => {
  const r = receipt(movie, newIds);
  return (
    <motion.div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="store-checkout">
      <div className="flex flex-col sm:flex-row items-center gap-10">
        <div className="text-center sm:text-left max-w-xs">
          <p className="rv-logo text-[var(--rv-yellow)] text-sm tracking-[0.3em]">CHECKOUT</p>
          <p className="rv-logo text-4xl leading-tight mt-1">Will that be all?</p>
          <p className="text-white/60 text-sm mt-2">Gail scans the box, eyes your membership card, and asks if you want popcorn. Again.</p>
          <div className="flex flex-col gap-2 mt-6">
            <button type="button" onClick={() => onPlay(movie)} className="rv-logo h-14 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-xl flex items-center justify-center gap-2 hover:scale-[1.03] transition-transform shadow-xl" data-testid="store-play-btn"><Play className="w-5 h-5 fill-current" />TAKE IT HOME</button>
            <button type="button" onClick={onBack} className="h-11 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 transition-colors" data-testid="store-checkout-back"><ArrowLeft className="w-4 h-4" />Keep browsing</button>
          </div>
        </div>
        <div className="rv-receipt w-[300px] pb-6">
          <div className="rv-receipt-print rv-mono text-[17px] leading-[1.15] px-5 pt-5" data-testid="store-receipt">
            <p className="text-center text-2xl">{STORE_NAME}</p>
            <p className="text-center">STORE #0451 · SAME CARPET SINCE '89</p>
            <p className="text-center">{r.date}  {r.time}</p>
            <p className="my-2">--------------------------------</p>
            <Line l="MEMBER" r={'#' + r.member} />
            <p className="mt-2 uppercase truncate">{movie.title}</p>
            <Line l={'RENTAL · ' + r.nights} r={r.price} />
            <Line l="POPCORN (DECLINED)" r="$0.00" />
            <Line l="REWIND FEE" r="$0.00" />
            <p className="my-2">--------------------------------</p>
            <Line l="TOTAL" r={r.price} />
            <p className="mt-3" data-testid="store-due-date">DUE BACK: {r.due} BY MIDNIGHT</p>
            <p>{r.late}</p>
            <p className="text-center mt-3">** BE KIND, PLEASE REWIND **</p>
            <div className="rv-barcode mt-3 mx-6" />
            <p className="text-center text-sm mt-1">THANK YOU. COME AGAIN. PLEASE.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
