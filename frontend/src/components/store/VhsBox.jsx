import { memo } from "react";
import { thumbUrl } from "@/lib/tmdbMatcher";
import { priceTag, hasRewindSticker } from "@/lib/videoStore";
import { StoreLogo } from "@/components/store/StoreLogo";

export const posterSrc = (p, size = 'w342') => {
  if (!p) return null;
  if (p.startsWith('/api/')) return process.env.REACT_APP_BACKEND_URL + p;
  return thumbUrl(p, size);
};

// Face-out rental case on the shelf
export const VhsBox = memo(({ movie, newIds, onPull, width }) => {
  const tag = priceTag(movie, newIds);
  const src = posterSrc(movie.poster_path);
  return (
    <button type="button" className="rv-box text-left" style={width ? { width } : undefined} onClick={() => onPull(movie)}
      title={movie.title} data-testid={`store-box-${movie.id}`}>
      <div className="flex justify-center"><StoreLogo size="sm" /></div>
      <div className="rv-box-window">
        {src ? <img src={src} alt={movie.title} loading="lazy" draggable={false} />
          : <div className="w-full h-full flex items-center justify-center p-2 text-center rv-logo text-[11px] text-[var(--rv-yellow)] bg-[var(--rv-blue-deep)]">{movie.title}</div>}
        <div className="rv-glare" />
      </div>
      <span className={"rv-price " + tag.tone}>{tag.label}<br />{tag.price} · {tag.nights}</span>
      {hasRewindSticker(movie) && <span className="rv-sticker-rewind">BE KIND PLEASE REWIND</span>}
    </button>
  );
});
