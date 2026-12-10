import { Filter, X } from "lucide-react";

export const QF_LABELS = {
  favorites: "Favorites", "no-poster": "No Poster", "no-rating": "No Rating", "no-year": "No Year",
  "no-genre": "No Genre", "no-match": "No Match", custom: "Custom Entries", recent: "Recently Added",
};

// Gentle reminder that a sidebar Quick Filter is narrowing the library; click to clear it
export const FilterReminder = ({ filter, searching, shown, total, onClear }) => {
  const label = QF_LABELS[filter];
  if (!label) return null;
  return (
    <button
      type="button"
      onClick={onClear}
      title={`Only showing ${label} (${shown} of ${total} titles). Click to show your whole library.`}
      className="oc-chip-in oc-filter-remind group h-7 pl-2 pr-2.5 rounded-full border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 text-[11px] flex items-center gap-1.5 transition-colors"
      data-testid="filter-reminder"
    >
      <span className="relative flex w-2 h-2">
        <span className="absolute inset-0 rounded-full bg-amber-400 opacity-60 animate-ping [animation-duration:2.4s]" />
        <span className="relative w-2 h-2 rounded-full bg-amber-400" />
      </span>
      <Filter className="w-3 h-3" />
      <span data-testid="filter-reminder-text">
        {searching ? `Searching only ${label}` : `${label} filter on`}
      </span>
      <span className="text-amber-200/60">· {shown}</span>
      <X className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
    </button>
  );
};
