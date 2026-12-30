import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tr, trn } from "@/lib/i18n";

const OPTIONS = [3, 5, 10, 15, 20, 30, 50];

// Minimum film count for a top-rated list, remembered per list
export function useMinFilms(key, fallback) {
  const [min, setMin] = useState(() => Number(localStorage.getItem(key)) || fallback);
  const save = (n) => { localStorage.setItem(key, String(n)); setMin(n); };
  return [min, save];
}

export const MinFilmsPicker = ({ value, onChange, testId }) => (
  <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
    <SelectTrigger className="ml-auto h-6 w-auto gap-1 px-2 text-[11px] border-border/60 bg-transparent text-muted-foreground" data-testid={testId} title={tr("Minimum films to be ranked")}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {OPTIONS.map((n) => (
        <SelectItem key={n} value={String(n)} className="text-xs" data-testid={`${testId}-${n}`}>{tr("at least {films}", { films: trn(n, "film", "films") })}</SelectItem>
      ))}
    </SelectContent>
  </Select>
);
