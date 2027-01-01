import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Copy, CreditCard, Key, Mail, Monitor, StickyNote } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ComputerBadges, lastSeenLabel } from "./ComputerBadges";
import { MoveLicenseButton } from "./MoveLicenseButton";
import { MoveHistory } from "./MoveHistory";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

const Section = ({ icon: Icon, title, children, testId }) => (
  <div className="space-y-2" data-testid={testId}>
    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"><Icon className="w-3.5 h-3.5" /> {title}</h4>
    {children}
  </div>
);

const Empty = ({ children }) => <p className="text-xs text-muted-foreground/60 italic">{children}</p>;
const Row = ({ children, testId }) => <div className="p-2 rounded-md bg-secondary/40 border border-border/40 text-xs space-y-1" data-testid={testId}>{children}</div>;

export const CustomerProfile = ({ email, onClose, onChanged }) => {
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/customer`, { params: { email }, withCredentials: true });
      setData(res.data);
      setNotes(res.data.notes || "");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not load customer");
    }
  }, [email]);

  useEffect(() => { if (email) { setData(null); load(); } }, [email, load]);

  const saveNotes = async () => {
    setSaving(true);
    try {
      const res = await axios.put(`${API}/admin/customer/notes`, { email, notes }, { withCredentials: true });
      setData((d) => ({ ...d, notes_updated_at: res.data.updated_at }));
      toast.success("Notes saved");
    } catch { toast.error("Could not save notes"); } finally { setSaving(false); }
  };
  const changed = () => { load(); onChanged?.(); };
  const u = data?.user;

  return (
    <Dialog open={!!email} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" data-testid="customer-profile">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="customer-profile-name">
            {u?.name || email}
            {u && <Badge variant={u.subscription_tier === "pro" ? "default" : "secondary"} className="text-[10px]">{u.subscription_tier === "pro" ? "Pro" : "Free"}</Badge>}
          </DialogTitle>
          <DialogDescription data-testid="customer-profile-email">
            {email}{u?.created_at ? ` · Joined ${new Date(u.created_at).toLocaleDateString()}` : u ? "" : " · No website account (gift or desktop-only)"}
          </DialogDescription>
        </DialogHeader>
        {!data ? <p className="text-sm text-muted-foreground py-6 text-center">Loading…</p> : (
          <div className="space-y-5">
            <Section icon={CreditCard} title="Purchases" testId="customer-purchases">
              {data.payments.length === 0 ? <Empty>No purchases</Empty> : data.payments.map((p) => (
                <Row key={p.transaction_id || p.session_id}>
                  <div className="flex justify-between"><span className="font-medium">${((p.amount || 0) / 100).toFixed(2)} {(p.currency || "").toUpperCase()}</span>
                    <Badge className={`text-[10px] ${p.payment_status === "paid" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20" : "bg-secondary text-muted-foreground"}`}>{p.payment_status}</Badge></div>
                  <div className="text-muted-foreground">{fmt(p.created_at)}</div>
                </Row>
              ))}
            </Section>
            <Section icon={Key} title="Licence keys" testId="customer-licenses">
              {data.licenses.length === 0 ? <Empty>No licence key</Empty> : data.licenses.map((l) => (
                <Row key={l.license_key}>
                  <div className="flex items-center gap-2">
                    <code className="font-mono bg-background px-1.5 py-0.5 rounded">{l.license_key}</code>
                    <button onClick={() => { navigator.clipboard?.writeText(l.license_key); toast.success("Copied"); }} className="text-muted-foreground hover:text-foreground"><Copy className="w-3 h-3" /></button>
                    <Badge variant={l.is_active ? "default" : "destructive"} className={l.is_active ? "text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20" : "text-[10px]"}>{l.is_active ? "Active" : "Revoked"}</Badge>
                    {l.gift && <Badge variant="outline" className="text-[10px] text-pink-400 border-pink-400/30">Gift</Badge>}
                  </div>
                  <div className="text-muted-foreground">Registered computer: {l.activated_machine_id ? `${l.activated_machine_id.substring(0, 16)}…` : "none yet"} · Created {fmt(l.created_at)}</div>
                  {l.gift_note && <div className="text-muted-foreground">Gift note: {l.gift_note}</div>}
                  <MoveHistory licence={l} />
                </Row>
              ))}
            </Section>
            <Section icon={Monitor} title={`Computers (${data.computers.length})`} testId="customer-computers">
              {data.computers.length === 0 ? <Empty>The desktop app hasn't checked in with this key yet</Empty> : data.computers.map((c, j) => (
                <Row key={`${c.machine_id}-${j}`} testId={`customer-computer-${j}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-muted-foreground">{c.machine_id.substring(0, 20)}…</span>
                    <ComputerBadges c={{ ...c, other_computer: !c.registered && !c.retired && !!c.license_key }} idx={`p-${j}`} />
                    {c.license_key && !c.registered && <MoveLicenseButton licenseKey={c.license_key} machineId={c.machine_id} onDone={changed} testId={`customer-move-${j}`} />}
                  </div>
                  <div className="text-muted-foreground">v{c.version || "?"} · {(c.movie_count || 0).toLocaleString()} titles · {c.session_count || 1} sessions · first {c.first_seen ? new Date(c.first_seen).toLocaleDateString() : "—"} · last {lastSeenLabel(c.last_seen)}</div>
                </Row>
              ))}
            </Section>
            <Section icon={Mail} title="Emails sent" testId="customer-emails">
              {data.emails.length === 0 ? <Empty>No emails recorded</Empty> : data.emails.map((e, j) => (
                <Row key={j}><div className="flex justify-between"><span>{e.subject}</span>
                  <span className={e.sent ? "text-emerald-400" : "text-red-400"}>{e.sent ? "Sent" : "Failed"}</span></div>
                  <div className="text-muted-foreground">{fmt(e.at)}</div></Row>
              ))}
            </Section>
            <Section icon={StickyNote} title="Your notes" testId="customer-notes">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Moved to a new PC in Dec, confirmed by email" className="text-xs min-h-[80px]" data-testid="customer-notes-input" />
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">{data.notes_updated_at ? `Last saved ${fmt(data.notes_updated_at)}` : "Only you can see these"}</span>
                <Button size="sm" className="h-7 text-xs" onClick={saveNotes} disabled={saving} data-testid="customer-notes-save">{saving ? "Saving…" : "Save notes"}</Button>
              </div>
            </Section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
