import { useMemo, useState } from "react";
import { Search, PenSquare, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { noMatchReasons } from "@/lib/matchHelper";
import { tr } from "@/lib/i18n";

export const MatchTable = ({ items, onFind, onCustom }) => {
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.map((m, i) => ({ m, i, reason: noMatchReasons(m)[0] }))
      .filter(({ m }) => !s || String(m.title || '').toLowerCase().includes(s) || String(m.file_name || '').toLowerCase().includes(s));
  }, [items, q]);
  return (
    <div className="space-y-3" data-testid="match-table">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${items.length} titles`} className="pl-9" data-testid="match-table-filter" />
      </div>
      <div className="rounded-xl border border-border/70 overflow-hidden">
        <div className="grid grid-cols-[1.4fr_1.6fr_1.2fr_auto] gap-3 px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground bg-secondary/40">
          <span>{tr("Title")}</span><span>{tr("File name")}</span><span>{tr("Likely reason")}</span><span />
        </div>
        <div className="max-h-[52vh] overflow-y-auto divide-y divide-border/50">
          {rows.map(({ m, i, reason }) => (
            <div key={m.id} className="grid grid-cols-[1.4fr_1.6fr_1.2fr_auto] gap-3 px-3 py-2 items-center text-sm hover:bg-secondary/30 transition-colors" data-testid={`match-row-${m.id}`}>
              <span className="truncate font-medium">{m.title || m.file_name}</span>
              <span className="truncate text-xs text-muted-foreground" title={m.file_path}>{m.file_name}</span>
              <span className="truncate text-xs text-amber-300/90" title={reason.tip}>{reason.text}</span>
              <span className="flex gap-1.5">
                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => onFind(i)} data-testid={`match-row-find-${m.id}`}><ScanSearch className="w-3.5 h-3.5 mr-1" />{tr("Find")}</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => onCustom(m)} data-testid={`match-row-custom-${m.id}`}><PenSquare className="w-3.5 h-3.5" /></Button>
              </span>
            </div>
          ))}
          {!rows.length && <p className="text-sm text-muted-foreground text-center py-8">{tr("No titles here")}</p>}
        </div>
      </div>
    </div>
  );
};
