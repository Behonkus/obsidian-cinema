import { useState } from "react";
import { motion } from "framer-motion";
import { X, Inbox } from "lucide-react";
import { posterSrc } from "@/components/store/VhsBox";
import { recentlyPlayed, returnVerdict } from "@/lib/videoStore";

// Drop a film in the return slot for a silly verdict
export const ReturnSlot = ({ movies, onClose }) => {
  const list = recentlyPlayed(movies);
  const [dropping, setDropping] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const drop = (m) => {
    setVerdict(null);
    setDropping(m);
    setTimeout(() => { setVerdict(returnVerdict(m)); setDropping(null); }, 950);
  };
  return (
    <motion.div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="store-return-slot">
      <div className="relative w-full max-w-3xl rounded-2xl bg-[var(--rv-blue)] border-4 border-[var(--rv-yellow)] p-6 shadow-2xl">
        <button type="button" onClick={onClose} className="absolute top-3 right-3 p-2 rounded-full hover:bg-white/10" data-testid="store-return-close"><X className="w-5 h-5" /></button>
        <p className="rv-logo text-[var(--rv-yellow)] text-sm tracking-[0.3em]">AFTER HOURS</p>
        <p className="rv-logo text-3xl">RETURN SLOT</p>
        <p className="text-sm text-white/60 mt-1">Pick a film you watched and drop it in. Kevin checks if you rewound it.</p>
        <div className="mt-5 mx-auto w-64 h-10 rounded-md bg-black border-4 border-[#d9c9a3] flex items-center justify-center text-[10px] tracking-[0.3em] text-white/50"><Inbox className="w-4 h-4 mr-2" />TAPES ONLY</div>
        <div className="relative h-0">
          {dropping && posterSrc(dropping.poster_path) && <img src={posterSrc(dropping.poster_path)} alt="" className="rv-drop absolute left-1/2 -translate-x-1/2 -top-24 w-16 rounded" />}
        </div>
        {verdict && (
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={"mt-5 rounded-lg p-4 text-center " + (verdict.ok ? 'bg-emerald-500/20 border border-emerald-300/40' : 'bg-[var(--rv-red)]/30 border border-red-300/40')} data-testid="store-return-verdict">
            <p className="rv-logo text-3xl">{verdict.title}</p>
            <p className="text-sm text-white/80 mt-1">{verdict.text}</p>
          </motion.div>
        )}
        <div className="mt-6 flex gap-3 overflow-x-auto rv-scroll pb-3">
          {list.map((m) => (
            <button key={m.id} type="button" onClick={() => drop(m)} disabled={!!dropping} className="shrink-0 w-24 text-left group disabled:opacity-50" data-testid={`store-return-${m.id}`}>
              <div className="rv-box !w-24 !p-1"><div className="rv-box-window !h-full !mt-0">{posterSrc(m.poster_path) && <img src={posterSrc(m.poster_path)} alt="" />}</div></div>
              <p className="text-[11px] mt-1 truncate group-hover:text-[var(--rv-yellow)]">{m.title}</p>
            </button>
          ))}
          {!list.length && <p className="text-sm text-white/60">Nothing to return yet.</p>}
        </div>
      </div>
    </motion.div>
  );
};
