import { Fragment, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Activity, ChevronDown, ChevronRight, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FilterChips } from "./FilterChips";
import { ComputerBadges, daysSince, lastSeenLabel } from "./ComputerBadges";
import { MoveLicenseButton } from "./MoveLicenseButton";

const QUIET_DAYS = 60;
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Free, unlicensed, no movies, and opened once or quiet for 60+ days: probably tried the app and left
export const isQuarantined = (r) => !r.is_pro && !r.license_key && !r.gift && !(r.movie_count > 0)
  && ((r.session_count || 1) <= 1 || (daysSince(r.last_seen) ?? 0) >= QUIET_DAYS);

const groupRecords = (records) => {
  const map = new Map();
  records.forEach((r) => {
    const key = r.email ? r.email.toLowerCase() : `anon:${r.machine_id}:${map.size}`;
    if (!map.has(key)) map.set(key, { key, email: r.email, name: r.name, computers: [] });
    map.get(key).computers.push(r);
  });
  return [...map.values()].map((g) => {
    const latest = [...g.computers].sort((a, b) => (b.last_seen || "").localeCompare(a.last_seen || ""))[0];
    return {
      ...g, latest,
      is_pro: g.computers.some((c) => c.is_pro),
      gift: g.computers.some((c) => c.gift),
      flagged: g.computers.some((c) => c.other_computer),
    };
  });
};

const matches = (g, q) => !q || [g.email, g.name, ...g.computers.flatMap((c) => [c.machine_id, c.license_key])]
  .some((v) => v && v.toLowerCase().includes(q));

const FILTERS = { all: () => true, pro: (g) => g.is_pro, free: (g) => !g.is_pro, gift: (g) => g.gift, flagged: (g) => g.flagged, quarantined: () => true };

export const UsageInstalls = ({ records, onOpenCustomer, onChanged }) => {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState({});
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const quarantineView = filter === "quarantined";

  const quarantined = useMemo(() => records.filter(isQuarantined), [records]);
  const active = useMemo(() => records.filter((r) => !isQuarantined(r)), [records]);
  const visibleRecords = useMemo(() => active.filter((r) => showAll || (daysSince(r.last_seen) ?? 0) <= QUIET_DAYS), [active, showAll]);
  const hidden = active.length - visibleRecords.length;
  const groups = useMemo(() => groupRecords(visibleRecords), [visibleRecords]);
  const qGroups = useMemo(() => groupRecords(quarantined), [quarantined]);
  const needle = q.trim().toLowerCase();
  const searched = groups.filter((g) => matches(g, needle));
  const qSearched = qGroups.filter((g) => matches(g, needle));
  const shown = quarantineView ? qSearched : searched.filter(FILTERS[filter]);
  const counts = Object.fromEntries(Object.entries(FILTERS).map(([k, f]) => [k, searched.filter(f).length]));
  counts.quarantined = qSearched.length;

  const remove = async (ids) => {
    setBusy(true);
    try {
      const res = await axios.post(`${API}/admin/usage/remove`, { machine_ids: ids }, { withCredentials: true });
      toast.success(`Removed ${res.data.removed} computer${res.data.removed === 1 ? "" : "s"}`);
      setConfirmAll(false);
      onChanged?.();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not remove");
    } finally { setBusy(false); }
  };

  return (
    <Card data-testid="usage-installs">
      <CardHeader className="pb-2 pt-4 px-5 space-y-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Activity className="w-4 h-4" /> Desktop users ({shown.length} {shown.length === 1 ? "person" : "people"}, {shown.reduce((s, g) => s + g.computers.length, 0)} computers)
        </CardTitle>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search name, email, key or computer..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 h-9" data-testid="usage-search" />
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Switch checked={showAll} onCheckedChange={setShowAll} data-testid="usage-show-all" />
            Show all{hidden > 0 && !showAll ? ` (${hidden} quiet ${QUIET_DAYS}+ days hidden)` : ""}
          </label>
        </div>
        <FilterChips value={filter} onChange={setFilter} testPrefix="usage-filter"
          options={[["all", "All", counts.all], ["pro", "Pro", counts.pro], ["free", "Free", counts.free], ["gift", "Gift", counts.gift], ["flagged", "Flagged", counts.flagged], ["quarantined", "Quarantined", counts.quarantined]]} />
        {quarantineView && (
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-secondary/30 px-3 py-2" data-testid="usage-quarantine-info">
            <p className="text-xs text-muted-foreground flex-1 min-w-[240px]">
              Free computers with no movies that opened the app only once, or haven't checked in for {QUIET_DAYS}+ days. They move back to the main list by themselves when they open the app again. Pro and gift computers are never quarantined. Removing deletes the usage record only; if they come back they show as a new computer.
            </p>
            {shown.length > 0 && (confirmAll ? (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="destructive" className="h-8 text-xs" disabled={busy} onClick={() => remove(shown.flatMap((g) => g.computers.map((c) => c.machine_id)))} data-testid="usage-quarantine-remove-confirm">Remove {shown.reduce((s, g) => s + g.computers.length, 0)} for good</Button>
                <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setConfirmAll(false)} data-testid="usage-quarantine-remove-cancel">Cancel</Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => setConfirmAll(true)} data-testid="usage-quarantine-remove-all"><Trash2 className="w-3.5 h-3.5" /> Remove all shown</Button>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="px-5 pb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="usage-table">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                {["User", "Computers", "Tier", "Version", "Movies", "Sessions", "First Seen", "Last Seen", ...(quarantineView ? [""] : [])].map((h, k) => <th key={k} className="text-left p-2 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map((g, i) => (
                <GroupRows key={g.key} g={g} i={i} open={!!open[g.key]} toggle={() => setOpen((o) => ({ ...o, [g.key]: !o[g.key] }))} onOpenCustomer={onOpenCustomer} onChanged={onChanged} onRemove={quarantineView ? () => remove(g.computers.map((c) => c.machine_id)) : null} busy={busy} />
              ))}
              {shown.length === 0 && <tr><td colSpan={quarantineView ? 9 : 8} className="p-6 text-center text-muted-foreground text-xs">{quarantineView ? "Nobody is quarantined" : "No matching users"}</td></tr>}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

const GroupRows = ({ g, i, open, toggle, onOpenCustomer, onChanged, onRemove, busy }) => {
  const multi = g.computers.length > 1;
  const sessions = g.computers.reduce((s, c) => s + (c.session_count || 1), 0);
  const first = g.computers.map((c) => c.first_seen).filter(Boolean).sort()[0];
  const recent = (daysSince(g.latest.last_seen) ?? 99) <= 7;
  return (
    <Fragment>
      <tr className="border-b border-border/50 hover:bg-secondary/30" data-testid={`usage-group-${i}`}>
        <td className="p-2" data-testid={`usage-user-${i}`}>
          {g.email ? (
            <button className="text-left leading-tight hover:underline" onClick={() => onOpenCustomer(g.email)} data-testid={`usage-open-customer-${i}`}>
              {g.name && <div className="text-xs font-medium">{g.name}</div>}
              <div className="text-xs text-muted-foreground">{g.email}</div>
            </button>
          ) : (
            <span className="text-xs text-muted-foreground/60 italic" title="Free desktop users don't sign in, so there is no email to show">Anonymous (free)</span>
          )}
          {g.flagged && <div className="mt-1"><Badge className="bg-orange-500/15 text-orange-400 border-orange-500/30 text-[10px]" data-testid={`usage-flagged-${i}`}>Key used on another computer</Badge></div>}
        </td>
        <td className="p-2">
          {multi || g.email ? (
            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" onClick={toggle} data-testid={`usage-expand-${i}`}>
              {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              {g.computers.length} computer{g.computers.length !== 1 ? "s" : ""}
            </button>
          ) : (
            <span className="text-xs text-muted-foreground font-mono">{g.latest.machine_id?.substring(0, 16)}…</span>
          )}
        </td>
        <td className="p-2">
          <Badge variant={g.is_pro ? "default" : "secondary"} className={g.is_pro ? "bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]" : "text-[10px]"}>{g.is_pro ? "Pro" : "Free"}</Badge>
          {!g.is_pro && (g.latest.movie_count || 0) > 500 && <Badge className="ml-1 bg-red-500/15 text-red-400 border-red-500/30 text-[10px]" title="Free install with more than 500 titles" data-testid={`usage-over-limit-${i}`}>Over limit</Badge>}
        </td>
        <td className="p-2 text-xs text-muted-foreground">v{g.latest.version || "?"}</td>
        <td className="p-2 text-xs font-medium">{(g.latest.movie_count || 0).toLocaleString()}</td>
        <td className="p-2 text-xs text-muted-foreground">{sessions}</td>
        <td className="p-2 text-xs text-muted-foreground">{first ? new Date(first).toLocaleDateString() : "—"}</td>
        <td className="p-2"><span className={"text-xs " + (recent ? "text-green-400 font-medium" : "text-muted-foreground")}>{lastSeenLabel(g.latest.last_seen)}</span></td>
        {onRemove && <td className="p-2"><Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-muted-foreground hover:text-red-400" disabled={busy} onClick={onRemove} data-testid={`usage-quarantine-remove-${i}`}><Trash2 className="w-3.5 h-3.5" /></Button></td>}
      </tr>
      {open && g.computers.map((c, j) => (
        <tr key={`${c.machine_id}-${j}`} className="bg-secondary/20 border-b border-border/30" data-testid={`usage-computer-${i}-${j}`}>
          <td className="p-2 pl-6" colSpan={2}>
            <div className="text-xs font-mono text-muted-foreground">{c.machine_id?.substring(0, 20)}…</div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <ComputerBadges c={c} idx={`${i}-${j}`} />
              {c.license_key && !c.registered && <MoveLicenseButton licenseKey={c.license_key} machineId={c.machine_id} onDone={onChanged} testId={`usage-move-${i}-${j}`} />}
            </div>
          </td>
          <td className="p-2 text-[10px] text-muted-foreground">{c.is_pro ? "Pro" : "Free"}</td>
          <td className="p-2 text-xs text-muted-foreground">v{c.version || "?"}</td>
          <td className="p-2 text-xs">{(c.movie_count || 0).toLocaleString()}</td>
          <td className="p-2 text-xs text-muted-foreground">{c.session_count || 1}</td>
          <td className="p-2 text-xs text-muted-foreground">{c.first_seen ? new Date(c.first_seen).toLocaleDateString() : "—"}</td>
          <td className="p-2 text-xs text-muted-foreground">{lastSeenLabel(c.last_seen)}</td>
        </tr>
      ))}
    </Fragment>
  );
};
