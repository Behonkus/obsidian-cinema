import { Badge } from "@/components/ui/badge";

export const daysSince = (iso) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86400000) : null);

export const lastSeenLabel = (iso) => {
  const d = daysSince(iso);
  if (d === null) return "—";
  return d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`;
};

export const ComputerBadges = ({ c, idx }) => (
  <span className="inline-flex flex-wrap gap-1">
    {c.registered && <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]" data-testid={`computer-registered-${idx}`}>Registered</Badge>}
    {c.retired && <Badge variant="secondary" className="text-[10px]" data-testid={`computer-retired-${idx}`}>Retired</Badge>}
    {c.other_computer && (
      <Badge className="bg-orange-500/15 text-orange-400 border-orange-500/30 text-[10px]" title="This licence key is registered to a different computer. Same person on a new PC, or a shared key." data-testid={`usage-other-computer-${idx}`}>
        Key used on another computer
      </Badge>
    )}
    {c.gift && <Badge variant="outline" className="text-[10px] text-pink-400 border-pink-400/30">Gift</Badge>}
  </span>
);
