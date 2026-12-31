import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Megaphone, Trash2, Pencil, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OffersCard } from "@/components/admin/OffersCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { BannerStrip, BANNER_TONES } from "@/components/BannerStrip";
import packageJson from "../../../package.json";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const TARGETS = [
  { id: "all", label: "Everyone" }, { id: "pro", label: "Pro users" }, { id: "free", label: "Free users" },
  { id: "older", label: "Older than a version" }, { id: "emails", label: "Chosen licence emails" },
];
const OFFER_TEMPLATE = () => ({
  ...EMPTY,
  title: "20% off Obsidian Cinema Pro",
  message: "Organize your whole collection with no limits, plus Lobby Mode and Cast & Director Insights",
  tone: "celebrate",
  button_label: "Claim 20% off",
  button_url: `${window.location.origin}/upgrade?offer=UPGRADE20`,
  target: "free",
});

const RELEASES_URL = "https://github.com/Behonkus/obsidian-cinema/releases/latest";
const AUTO_UPDATE_TEMPLATE = () => ({
  ...EMPTY,
  title: "Your library can now update itself",
  message: "Update to 1.7.7 and new files dropped into your folders appear on their own — no Update Library needed",
  tone: "update",
  button_label: "Get 1.7.7",
  button_url: RELEASES_URL,
  target: "older",
  target_version: "1.7.7",
});
const MATCH_HELPER_TEMPLATE = () => ({
  ...EMPTY,
  title: "Titles stuck on No Match? Meet Match Helper",
  message: "1.7.8 shows why each title didn't match, offers a pick list of likely matches, and lets you make custom entries with your own poster",
  tone: "update",
  button_label: "Get 1.7.8",
  button_url: RELEASES_URL,
  target: "older",
  target_version: "1.7.8",
});
const V179_TEMPLATE = () => ({
  ...EMPTY,
  title: "1.7.9 is here: the Franchise Vault and Smart Search",
  message: "See every movie series you own and what's missing, search by what happens (\"shark\", \"fast cars\"), plus livelier cards, stats and Lobby Mode",
  tone: "update",
  button_label: "Get 1.7.9",
  button_url: RELEASES_URL,
  target: "older",
  target_version: "1.7.9",
});
const V180_TEMPLATE = () => ({
  ...EMPTY,
  title: "1.8.0 is here: Obsidian Cinema now speaks 12 languages",
  message: "Switch the app and your movie details to your language, plus daily backups and new tools for moved or missing files",
  tone: "update",
  button_label: "Get 1.8.0",
  button_url: RELEASES_URL,
  target: "older",
  target_version: "1.8.0",
});
const SHELF_TEMPLATE = () => ({
  ...EMPTY,
  title: "Meet the New Arrivals shelf",
  message: "Your newest titles on a shelf of DVD and Blu-ray cases — plus a Pick something for me button. Update to 1.7.7 to try it",
  tone: "celebrate",
  button_label: "Get 1.7.7",
  button_url: RELEASES_URL,
  target: "older",
  target_version: "1.7.7",
});

const EMPTY = { title: "", message: "", tone: "announce", button_label: "", button_url: "", target: "all", target_version: packageJson.version, target_emails: [], starts_at: "", ends_at: "", dismissible: true, active: true };
const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const toIso = (local) => (local ? new Date(local).toISOString() : null);
const errText = (e) => { const d = e?.response?.data?.detail; return Array.isArray(d) ? d.map(x => x.msg.replace(/^Value error, /, "")).join("; ") : d || "Something went wrong"; };

export const targetSummary = (b) => (b.target === "older" ? `Older than v${b.target_version}` : b.target === "emails" ? `${b.target_emails.length} licence email(s)` : TARGETS.find(t => t.id === b.target)?.label);

const Chips = ({ options, value, onPick, prefix }) => (
  <div className="flex flex-wrap gap-1.5">
    {options.map(o => (
      <button key={o.id} type="button" onClick={() => onPick(o.id)} aria-pressed={value === o.id} data-testid={`${prefix}-${o.id}`}
        className={'h-8 px-3 rounded-full border text-xs font-medium transition-colors ' + (value === o.id ? 'bg-primary border-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground')}>
        {o.label}
      </button>
    ))}
  </div>
);

const Field = ({ label, children }) => <div className="space-y-1.5"><p className="text-xs font-medium text-muted-foreground">{label}</p>{children}</div>;

const BannerForm = ({ form, set }) => (
  <div className="grid gap-4 md:grid-cols-2">
    <Field label="Headline"><Input value={form.title} maxLength={80} onChange={e => set({ title: e.target.value })} placeholder="Lobby Mode is here" data-testid="banner-title-input" /></Field>
    <Field label="Message (optional)"><Input value={form.message} maxLength={240} onChange={e => set({ message: e.target.value })} placeholder="Turn a spare TV into a cinema lobby display" data-testid="banner-message-input" /></Field>
    <Field label="Style"><Chips options={Object.entries(BANNER_TONES).map(([id, t]) => ({ id, label: t.label }))} value={form.tone} onPick={tone => set({ tone })} prefix="banner-tone" /></Field>
    <Field label="Who sees it"><Chips options={TARGETS} value={form.target} onPick={target => set({ target })} prefix="banner-target" /></Field>
    {form.target === "older" && <Field label="Show to versions older than"><Input value={form.target_version} onChange={e => set({ target_version: e.target.value })} placeholder="1.7.5" data-testid="banner-version-input" /></Field>}
    {form.target === "emails" && (
      <Field label="Licence emails (one per line or comma separated)">
        <Textarea rows={3} value={form.target_emails.join("\n")} onChange={e => set({ target_emails: e.target.value.split(/[\n,]+/).map(s => s.trim()) })} data-testid="banner-emails-input" />
      </Field>
    )}
    <Field label="Button text (optional)"><Input value={form.button_label} maxLength={30} onChange={e => set({ button_label: e.target.value })} placeholder="Learn more" data-testid="banner-button-label-input" /></Field>
    <Field label="Button link (https://…)"><Input value={form.button_url} onChange={e => set({ button_url: e.target.value })} placeholder="https://www.obsidiancinema.com" data-testid="banner-button-url-input" /></Field>
    <Field label="Starts (optional)"><Input type="datetime-local" value={form.starts_at} onChange={e => set({ starts_at: e.target.value })} data-testid="banner-starts-input" /></Field>
    <Field label="Ends (optional)"><Input type="datetime-local" value={form.ends_at} onChange={e => set({ ends_at: e.target.value })} data-testid="banner-ends-input" /></Field>
    <label className="flex items-center gap-2 text-sm"><Switch checked={form.dismissible} onCheckedChange={dismissible => set({ dismissible })} data-testid="banner-dismissible-switch" /> Users can close it</label>
  </div>
);

const pct = (n, d) => (d ? `${Math.round((n / d) * 100)}%` : "–");

const Stat = ({ label, value, sub, testId }) => (
  <div className="text-center min-w-[84px]" data-testid={testId}>
    <p className="text-sm font-semibold tabular-nums">{value.toLocaleString()}</p>
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}{sub ? ` · ${sub}` : ""}</p>
  </div>
);

const BannerStats = ({ stats = { seen: 0, clicked: 0, closed: 0 }, id }) => (
  <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-secondary/40 border border-border" title="Unique computers">
    <Stat label="Seen" value={stats.seen} testId={`banner-stat-seen-${id}`} />
    <Stat label="Clicked" value={stats.clicked} sub={pct(stats.clicked, stats.seen)} testId={`banner-stat-clicked-${id}`} />
    <Stat label="Closed" value={stats.closed} sub={pct(stats.closed, stats.seen)} testId={`banner-stat-closed-${id}`} />
  </div>
);

const BannerRow = ({ b, onEdit, onToggle, onDelete }) => (
  <div className="flex items-center gap-3 p-3 rounded-lg border border-border" data-testid={`banner-row-${b.id}`}>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate">{b.title}</p>
      <p className="text-xs text-muted-foreground">{targetSummary(b)}{b.ends_at ? ` · until ${new Date(b.ends_at).toLocaleString()}` : ""}</p>
    </div>
    <BannerStats stats={b.stats} id={b.id} />
    <Badge variant={b.active ? "default" : "secondary"}>{b.active ? "Live" : "Paused"}</Badge>
    <Button size="icon" variant="ghost" onClick={onToggle} title={b.active ? "Pause" : "Go live"} data-testid={`banner-toggle-${b.id}`}>{b.active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
    <Button size="icon" variant="ghost" onClick={onEdit} title="Edit" data-testid={`banner-edit-${b.id}`}><Pencil className="w-4 h-4" /></Button>
    <Button size="icon" variant="ghost" onClick={onDelete} title="Delete" data-testid={`banner-delete-${b.id}`}><Trash2 className="w-4 h-4 text-destructive" /></Button>
  </div>
);

export default function BannersAdmin() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (patch) => setForm(f => ({ ...f, ...patch }));
  const load = () => axios.get(`${API}/admin/banners`, { withCredentials: true }).then(r => setBanners(r.data.banners)).catch(() => {});
  useEffect(() => { load(); }, []);

  const payload = (f) => ({ ...f, starts_at: toIso(f.starts_at), ends_at: toIso(f.ends_at), target_emails: f.target_emails.filter(Boolean) });
  const save = async () => {
    setSaving(true);
    try {
      if (editId) await axios.put(`${API}/admin/banners/${editId}`, payload(form), { withCredentials: true });
      else await axios.post(`${API}/admin/banners`, payload(form), { withCredentials: true });
      toast.success(editId ? "Banner updated" : "Banner is live");
      setForm(EMPTY); setEditId(null); load();
    } catch (e) { toast.error(errText(e)); }
    setSaving(false);
  };
  const edit = (b) => { setEditId(b.id); setForm({ ...EMPTY, ...b, starts_at: toLocal(b.starts_at), ends_at: toLocal(b.ends_at) }); };
  const toggle = (b) => axios.put(`${API}/admin/banners/${b.id}`, { ...b, active: !b.active }, { withCredentials: true }).then(load).catch(e => toast.error(errText(e)));
  const remove = (b) => window.confirm(`Delete "${b.title}"?`) && axios.delete(`${API}/admin/banners/${b.id}`, { withCredentials: true }).then(load).catch(e => toast.error(errText(e)));

  return (
    <div className="space-y-4" data-testid="banners-admin">
      <OffersCard />
      <Card>
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-base font-[Outfit] flex items-center gap-2"><Megaphone className="w-4 h-4 text-primary" /> {editId ? "Edit banner" : "New in-app banner"}</CardTitle>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs text-muted-foreground">Shows at the top of the desktop app (v1.7.5 and newer). Apps check every few hours and on start.</p>
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(OFFER_TEMPLATE())} data-testid="banner-offer-template-btn">
                Use 20%-off Pro offer template
              </Button>
            )}
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(AUTO_UPDATE_TEMPLATE())} data-testid="banner-autoupdate-template-btn">
                Use "library updates itself" template
              </Button>
            )}
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(SHELF_TEMPLATE())} data-testid="banner-shelf-template-btn">
                Use "New Arrivals shelf" template
              </Button>
            )}
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(MATCH_HELPER_TEMPLATE())} data-testid="banner-matchhelper-template-btn">
                Use "Match Helper" template
              </Button>
            )}
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(V179_TEMPLATE())} data-testid="banner-v179-template-btn">
                Use "1.7.9 launch" template
              </Button>
            )}
            {!editId && (
              <Button size="sm" variant="outline" onClick={() => setForm(V180_TEMPLATE())} data-testid="banner-v180-template-btn">
                Use "1.8.0 launch" template
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-5">
          <BannerForm form={form} set={set} />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Preview</p>
            <div className="rounded-xl bg-[#0b0b0d] p-4"><BannerStrip banner={{ ...form, title: form.title || "Your headline" }} onButton={() => {}} onDismiss={() => {}} testId="banner-preview" /></div>
          </div>
          <div className="flex gap-2 justify-end">
            {editId && <Button variant="outline" onClick={() => { setEditId(null); setForm(EMPTY); }} data-testid="banner-cancel-btn">Cancel</Button>}
            <Button onClick={save} disabled={saving || !form.title.trim()} data-testid="banner-save-btn">{editId ? "Save changes" : "Publish banner"}</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2 pt-4 px-5"><CardTitle className="text-base font-[Outfit]">Banners ({banners.length})</CardTitle></CardHeader>
        <CardContent className="px-5 pb-5 space-y-2">
          {banners.length === 0 && <p className="text-sm text-muted-foreground" data-testid="banners-empty">No banners yet.</p>}
          {banners.map(b => <BannerRow key={b.id} b={b} onEdit={() => edit(b)} onToggle={() => toggle(b)} onDelete={() => remove(b)} />)}
        </CardContent>
      </Card>
    </div>
  );
}
