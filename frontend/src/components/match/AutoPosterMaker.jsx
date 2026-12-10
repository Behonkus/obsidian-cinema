import { useMemo, useState } from "react";
import { Shuffle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { makeAutoPoster } from "@/lib/matchHelper";

// Draws a title poster; shuffle through colour schemes, then use it
export const AutoPosterMaker = ({ title, year, onUse }) => {
  const [shift, setShift] = useState(0);
  const [busy, setBusy] = useState(false);
  const src = useMemo(() => makeAutoPoster(title, year, shift), [title, year, shift]);
  const use = async () => { setBusy(true); try { await onUse(src); } finally { setBusy(false); } };
  return (
    <div className="flex gap-3 items-start" data-testid="auto-poster-maker">
      <img src={src} alt="Auto-made poster" className="w-28 aspect-[2/3] rounded-md object-cover shadow-lg shadow-black/40 oc-chip-in" key={shift} data-testid="auto-poster-preview" />
      <div className="flex-1 space-y-2">
        <p className="text-xs text-muted-foreground leading-snug">A poster drawn from the title{year ? ' and year' : ''}. Great for home videos or anything without artwork.</p>
        <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-full" onClick={() => setShift(s => (s + 67) % 360)} data-testid="auto-poster-shuffle-btn">
          <Shuffle className="w-3 h-3" /> New colours
        </Button>
        <Button size="sm" className="h-8 text-xs gap-1.5 w-full" onClick={use} disabled={busy} data-testid="auto-poster-use-btn">
          <Check className="w-3 h-3" /> Use this poster
        </Button>
      </div>
    </div>
  );
};
