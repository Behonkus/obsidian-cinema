import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCw, Undo2, Star } from "lucide-react";
import { posterSrc } from "@/components/store/VhsBox";
import { StoreLogo } from "@/components/store/StoreLogo";
import { priceTag, castNames, genreList, hasRewindSticker } from "@/lib/videoStore";

function Front({ movie, tag }) {
  const src = posterSrc(movie.poster_path, 'w500');
  return (
    <div className="rv-face rv-box !w-full !h-full !p-4 !cursor-default flex flex-col">
      <div className="flex justify-center"><StoreLogo size="md" className="!text-base" /></div>
      <div className="rv-box-window flex-1 !h-auto mt-3">
        {src ? <img src={src} alt={movie.title} /> : <div className="w-full h-full flex items-center justify-center rv-logo text-3xl text-center p-6 text-[var(--rv-yellow)] bg-[var(--rv-blue-deep)]">{movie.title}</div>}
        <div className="rv-glare" />
      </div>
      <span className={"rv-price !text-xs !left-5 !bottom-6 " + tag.tone}>{tag.label} · {tag.nights}</span>
      {hasRewindSticker(movie) && <span className="rv-sticker-rewind !w-20 !h-20 !text-[11px] !bottom-16 !-right-3">BE KIND PLEASE REWIND</span>}
    </div>
  );
}

function Back({ movie, tag }) {
  const cast = castNames(movie);
  const facts = [movie.year, movie.runtime ? movie.runtime + ' MIN' : null, movie.certification].filter(Boolean).join('  ·  ');
  return (
    <div className="rv-face back rv-box !w-full !h-full !p-4 !cursor-default">
      <div className="h-full rounded-sm bg-[#f6f1e3] text-[#14205a] p-5 flex flex-col overflow-hidden" data-testid="store-box-back">
        <p className="rv-logo text-2xl leading-tight">{movie.title}</p>
        {facts && <p className="text-xs font-bold tracking-wider mt-1">{facts}</p>}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {movie.rating ? <span className="flex items-center gap-1 text-xs font-bold bg-[var(--rv-yellow)] px-2 py-0.5 rounded-sm"><Star className="w-3 h-3 fill-current" />{Number(movie.rating).toFixed(1)}</span> : null}
          {genreList(movie).slice(0, 3).map((g) => <span key={g} className="text-[10px] font-bold uppercase tracking-wider border border-[#14205a]/40 px-1.5 py-0.5 rounded-sm">{g}</span>)}
        </div>
        <p className="text-[13px] leading-relaxed mt-3 flex-1 overflow-y-auto pr-1">{movie.overview || "The box says nothing. The staff say it's \"really something.\" You'll have to find out."}</p>
        {cast.length > 0 && <p className="text-[11px] mt-2"><b>STARRING</b> {cast.join(', ')}</p>}
        {movie.director && <p className="text-[11px]"><b>DIRECTED BY</b> {movie.director}</p>}
        <div className="flex items-end justify-between gap-3 mt-3 pt-3 border-t border-[#14205a]/20">
          <div className="text-[9px] leading-tight max-w-[60%]">
            <p className="font-bold">{tag.label} · {tag.nights} · YOUR OWN COPY</p>
            <p>Please rewind before returning. Unrewound tapes earn a disappointed look from Kevin. That is the only fee.</p>
          </div>
          <div className="w-28"><div className="rv-barcode" /><p className="rv-mono text-xs text-center">0 {String([...String(movie.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000000000, 7)).padStart(9, '0')} 4</p></div>
        </div>
      </div>
    </div>
  );
}

// A box pulled off the shelf: flip it over, rent it, or put it back
export const BoxViewer = ({ movie, newIds, onRent, onClose }) => {
  const [flipped, setFlipped] = useState(false);
  const tag = priceTag(movie, newIds);
  return (
    <motion.div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} data-testid="store-box-viewer">
      <div className="flex items-center gap-10" onClick={(e) => e.stopPropagation()}>
        <motion.div className="rv-flip w-[340px] h-[600px] max-h-[82vh]" initial={{ y: 260, rotate: -14, scale: 0.4 }} animate={{ y: 0, rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
          <div className={"rv-flip-inner cursor-pointer" + (flipped ? " flipped" : "")} onClick={() => setFlipped((f) => !f)} data-testid="store-box-flip-area">
            <Front movie={movie} tag={tag} />
            <Back movie={movie} tag={tag} />
          </div>
        </motion.div>
        <motion.div className="flex flex-col gap-3 w-56" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
          <p className="rv-logo text-2xl leading-tight" data-testid="store-viewer-title">{movie.title}</p>
          <p className="text-sm text-white/60">{flipped ? 'Reading the back of the box like it is 1996.' : 'Click the box to flip it over.'}</p>
          <button type="button" onClick={() => onRent(movie)} className="rv-logo h-14 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] text-xl hover:scale-[1.03] transition-transform shadow-xl" data-testid="store-rent-btn">PICK THIS ONE</button>
          <p className="text-[11px] text-white/50 -mt-1 text-center" data-testid="store-free-note">Just for fun: nothing is bought or charged. This plays the film from your own library.</p>
          <button type="button" onClick={() => setFlipped((f) => !f)} className="h-11 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 transition-colors" data-testid="store-flip-btn"><RotateCw className="w-4 h-4" />Flip box</button>
          <button type="button" onClick={onClose} className="h-11 rounded-md bg-white/5 hover:bg-white/15 flex items-center justify-center gap-2 transition-colors" data-testid="store-putback-btn"><Undo2 className="w-4 h-4" />Put it back</button>
        </motion.div>
      </div>
    </motion.div>
  );
};
