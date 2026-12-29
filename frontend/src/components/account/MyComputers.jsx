import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ArrowRightLeft, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { tr } from "@/lib/i18n";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const short = (id) => id.substring(0, 8).toUpperCase();
const date = (iso) => (iso ? new Date(iso).toLocaleDateString() : "—");

export const MyComputers = () => {
  const [data, setData] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    axios.get(`${API}/license/my-computers`, { withCredentials: true }).then((r) => setData(r.data)).catch(() => setData({ computers: [] }));
  }, []);
  useEffect(load, [load]);

  const move = async () => {
    setBusy(true);
    try {
      await axios.post(`${API}/license/move-self`, { machine_id: target.machine_id }, { withCredentials: true });
      toast.success(tr("Licence moved. Restart Obsidian Cinema on that computer to finish."));
      setTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || tr("Could not move the licence"));
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <div className="h-14 animate-pulse bg-secondary/50 rounded-md" data-testid="my-computers-loading" />;
  if (data.computers.length === 0) return null;
  return (
    <div className="space-y-2 pt-2 border-t border-border/50" data-testid="my-computers">
      <p className="text-xs font-medium text-foreground flex items-center gap-1.5"><Monitor className="w-3.5 h-3.5" /> {tr("Your computers")}</p>
      <p className="text-[11px] text-muted-foreground">{tr("Got a new PC? Open Obsidian Cinema on it once with your key, then move your licence to it here. Each computer's ID is shown on the License page in the desktop app.")}</p>
      {data.computers.map((c, i) => (
        <div key={`${c.machine_id}-${i}`} className="flex items-center justify-between gap-2 p-2 rounded-md bg-secondary/40 border border-border/40" data-testid={`my-computer-${i}`}>
          <div className="min-w-0 text-[11px] leading-snug">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-foreground">{tr("Computer {id}", { id: short(c.machine_id) })}</span>
              {c.registered && <Badge className="text-[9px] h-4 px-1.5 bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20" data-testid={`my-computer-registered-${i}`}>{tr("Licensed")}</Badge>}
              {c.retired && <Badge variant="secondary" className="text-[9px] h-4 px-1.5">{tr("Previous")}</Badge>}
            </div>
            <div className="text-muted-foreground">{tr("{n} titles · v{v} · last used {d}", { n: (c.movie_count || 0).toLocaleString(), v: c.version || "?", d: date(c.last_seen) })}</div>
          </div>
          {!c.registered && data.is_active && (
            <Button size="sm" variant="outline" className="h-7 text-[11px] shrink-0" disabled={!!data.next_move_at} onClick={() => setTarget(c)} data-testid={`my-computer-move-${i}`}>
              <ArrowRightLeft className="w-3 h-3 mr-1" /> {tr("Move here")}
            </Button>
          )}
        </div>
      ))}
      {data.next_move_at && <p className="text-[11px] text-amber-400" data-testid="my-computers-cooldown">{tr("You can move your licence again after {d}.", { d: date(data.next_move_at) })}</p>}
      <AlertDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <AlertDialogContent data-testid="my-move-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Move your licence to computer {id}?", { id: target ? short(target.machine_id) : "" })}</AlertDialogTitle>
            <AlertDialogDescription>{tr("That computer becomes your licensed computer and the current one is marked as previous. You can do this once every 7 days.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="my-move-cancel">{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); move(); }} data-testid="my-move-confirm">{busy ? tr("Moving…") : tr("Move licence")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
