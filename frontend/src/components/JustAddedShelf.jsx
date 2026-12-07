import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { thumbUrl } from "@/lib/tmdbMatcher";

const FOLD_KEY = "obsidian_cinema_just_added_folded";
const isHD = (m) => /\b(2160p|4k|uhd|1080p|blu-?ray|bdremux|remux)\b/i.test(m.file_name || "");

// One case on the shelf: a spine that slides out to show its cover on hover
const CaseSpine = ({ movie, onOpen }) => {
  const bluray = isHD(movie);
  const poster = movie.poster_path ? thumbUrl(movie.poster_path, "w342") : null;
  return (
    <button
      type="button"
      onClick={() => onOpen(movie)}
      className={`oc-case group ${bluray ? "oc-case-bluray" : "oc-case-dvd"}`}
      title={movie.title + (movie.year ? ` (${movie.year})` : "")}
      data-testid={`just-added-case-${movie.id}`}
    >
      {poster && <img src={poster} alt="" loading="lazy" className="oc-case-cover" />}
      <span className="oc-case-spine">
        {poster && <img src={poster} alt="" aria-hidden="true" className="oc-case-spine-art" />}
        <span className="oc-case-band">{bluray ? "BLU-RAY" : "DVD"}</span>
        <span className="oc-case-title">{movie.title}</span>
        {movie.year && <span className="oc-case-year">{movie.year}</span>}
      </span>
    </button>
  );
};

export const JustAddedShelf = ({ items, onOpen }) => {
  const [folded, setFolded] = useState(() => localStorage.getItem(FOLD_KEY) === "1");
  const toggle = () => { setFolded(!folded); localStorage.setItem(FOLD_KEY, folded ? "0" : "1"); };
  if (!items.length) return null;
  return (
    <section className="mb-6" data-testid="just-added-shelf">
      <button type="button" onClick={toggle} className="flex items-center gap-2 mb-2 text-sm font-semibold font-[Outfit] hover:text-primary transition-colors" data-testid="just-added-toggle">
        <Sparkles className="w-4 h-4 text-primary" /> Just added
        <span className="text-xs font-normal text-muted-foreground">{items.length}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${folded ? "-rotate-90" : ""}`} />
      </button>
      {!folded && (
        <div className="oc-shelf" data-testid="just-added-row">
          <div className="oc-shelf-row">
            {items.map(m => <CaseSpine key={m.id} movie={m} onOpen={onOpen} />)}
          </div>
          <div className="oc-shelf-board" aria-hidden="true" />
        </div>
      )}
    </section>
  );
};
