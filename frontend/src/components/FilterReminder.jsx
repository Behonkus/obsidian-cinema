import { Filter, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { tr } from "@/lib/i18n";

export const QF_LABELS = {
  favorites: t("Favorites"), "no-poster": t("No Poster"), "no-rating": t("No Rating"), "no-year": t("No Year"),
  "no-genre": t("No Genre"), "no-match": t("No Match"), custom: t("Custom Entries"), franchises: t("Franchises"), recent: t("Recently Added"),
};

// Gentle reminder that a sidebar Quick Filter is narrowing the library; click to clear it
export const FilterReminder = ({ filter, searching, shown, total, onClear }) => {
  const label = QF_LABELS[filter];
  if (!label) return null;
  return (
    <button
      type="button"
      onClick={onClear}
      title={t('Only showing {label} ({shown} of {total} titles). Click to show your whole library.', { label, shown, total })}
      className="oc-chip-in oc-filter-remind group h-7 pl-2 pr-2.5 rounded-full border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 text-[11px] flex items-center gap-1.5 transition-colors"
      data-testid="filter-reminder"
    >
      <span className="relative flex w-2 h-2">
        <span className="absolute inset-0 rounded-full bg-amber-400 opacity-60 animate-ping [animation-duration:2.4s]" />
        <span className="relative w-2 h-2 rounded-full bg-amber-400" />
      </span>
      <Filter className="w-3 h-3" />
      <span data-testid="filter-reminder-text">
        {searching ? t('Searching only {label}', { label }) : t('{label} filter on', { label })}
      </span>
      <span className="text-amber-200/60">· {shown}</span>
      <X className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
    </button>
  );
};

// Shown when a search finds nothing inside the active filter but does find titles elsewhere
export const OutsideFilterHint = ({ count, filter, search, onShow }) => (
  <div className="oc-chip-in flex flex-col items-center gap-3 py-14 text-center" data-testid="outside-filter-hint">
    <p className="text-sm text-muted-foreground">
      No <span className="text-foreground">{QF_LABELS[filter] || 'filtered'}</span> {tr("titles match “")}{search}”.
    </p>
    <button
      type="button"
      onClick={onShow}
      className="h-9 px-4 rounded-full border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 text-sm flex items-center gap-2 transition-colors"
      data-testid="outside-filter-show-btn"
    >
      <Filter className="w-3.5 h-3.5" />
      Found {count} {count === 1 ? tr("title") : tr("titles")} outside this filter — show {count === 1 ? 'it' : 'them'}?
    </button>
  </div>
);
