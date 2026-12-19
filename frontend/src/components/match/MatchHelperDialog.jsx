import { useRef, useState } from "react";
import { Layers, Rows3, PenSquare, PartyPopper, SearchCheck, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MatchCard } from "@/components/match/MatchCard";
import { MatchTable } from "@/components/match/MatchTable";
import { CustomEntryDialog } from "@/components/match/CustomEntryDialog";
import { tr } from "@/lib/i18n";

function Tab({ id, tab, setTab, icon: Icon, label, count }) {
  const on = tab === id;
  return (
    <button type="button" onClick={() => setTab(id)} data-testid={`match-tab-${id}`}
      className={'h-8 px-3 rounded-full text-xs flex items-center gap-1.5 transition-colors ' + (on ? 'bg-primary text-primary-foreground' : 'bg-secondary/60 hover:bg-secondary')}>
      <Icon className="w-3.5 h-3.5" />{label}<span className="opacity-70 tabular-nums">{count}</span>
    </button>
  );
}

function CustomList({ items, onEdit }) {
  if (!items.length) return <p className="text-sm text-muted-foreground text-center py-10">{tr("No custom entries yet. Titles that can never match can be made into one from the other tabs.")}</p>;
  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-3 max-h-[60vh] overflow-y-auto" data-testid="custom-list">
      {items.map((m) => (
        <button key={m.id} type="button" onClick={() => onEdit(m)} className="text-left group" data-testid={`custom-item-${m.id}`}>
          <img src={m.poster_path} alt={m.title} className="w-full aspect-[2/3] object-cover rounded-lg border border-border group-hover:border-primary transition-colors" />
          <p className="text-xs font-medium mt-1 truncate">{m.title}</p>
          <p className="text-[10px] text-muted-foreground">{m.year || ''} · Edit</p>
        </button>
      ))}
    </div>
  );
}

export const MatchHelperDialog = ({ unmatched, custom, apiKey, onPick, onSaveCustom, onClose, onRetryAll, retryRun }) => {
  const [tab, setTab] = useState('cards');
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(null);
  const cache = useRef(new Map()).current;
  const i = Math.min(index, Math.max(0, unmatched.length - 1));
  const movie = unmatched[i];

  const pick = async (m, c) => {
    setBusy(c.id);
    await onPick(m, c);
    setBusy(null);
  };
  const saveCustom = (m, data) => { onSaveCustom(m, data); setEditing(null); };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto" data-testid="match-helper-dialog">
        <DialogHeader>
          <DialogTitle className="font-[Outfit] text-2xl">{tr("Match Helper")}</DialogTitle>
          <DialogDescription>{tr("See why each title found no match, pick the right one from the likely matches, or make it a custom entry.")}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          <Tab id="cards" tab={tab} setTab={setTab} icon={Layers} label={tr("One by one")} count={unmatched.length} />
          <Tab id="table" tab={tab} setTab={setTab} icon={Rows3} label={tr("All no-match titles")} count={unmatched.length} />
          <Tab id="custom" tab={tab} setTab={setTab} icon={PenSquare} label={tr("Custom entries")} count={custom.length} />
          {apiKey && unmatched.length > 0 && (
            <Button size="sm" variant="outline" className="ml-auto h-8 rounded-full text-xs gap-1.5" onClick={onRetryAll} disabled={!!retryRun}
              title={tr("Search again for every no-match title automatically, trying spellings without ' - &")} data-testid="match-retry-all-btn">
              {retryRun ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SearchCheck className="w-3.5 h-3.5" />}
              {retryRun ? `Retrying ${retryRun.done}/${retryRun.total}` : 'Retry all automatically'}
            </Button>
          )}
        </div>
        {tab !== 'custom' && !movie && (
          <div className="py-12 text-center space-y-2" data-testid="match-all-done">
            <PartyPopper className="w-8 h-8 mx-auto text-primary" />
            <p className="font-semibold">{tr("Every title has a match or a custom entry")}</p>
            <Button variant="outline" size="sm" onClick={onClose}>{tr("Close")}</Button>
          </div>
        )}
        {tab === 'cards' && movie && (
          <MatchCard movie={movie} apiKey={apiKey} cache={cache} position={i + 1} total={unmatched.length} busy={busy}
            onPick={pick} onPrev={() => setIndex(Math.max(0, i - 1))} onSkip={() => setIndex(i + 1 >= unmatched.length ? 0 : i + 1)} onCustom={setEditing} />
        )}
        {tab === 'table' && movie && <MatchTable items={unmatched} onFind={(n) => { setIndex(n); setTab('cards'); }} onCustom={setEditing} />}
        {tab === 'custom' && <CustomList items={custom} onEdit={setEditing} />}
        {editing && <CustomEntryDialog movie={editing} onSave={saveCustom} onClose={() => setEditing(null)} />}
      </DialogContent>
    </Dialog>
  );
};
