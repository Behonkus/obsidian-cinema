import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { BadgePercent, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useCountdown } from "@/hooks/useCountdown";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const errText = (e) => { const d = e.response?.data?.detail; return Array.isArray(d) ? d[0]?.msg?.replace(/^Value error, /, "") : d || "Something went wrong"; };

const OfferStatus = ({ offer }) => {
  const left = useCountdown(offer.ends_at);
  const live = offer.active && left !== "";
  return (
    <span className={"text-[11px] font-semibold px-2 py-0.5 rounded-full " + (live ? "bg-emerald-500/15 text-emerald-400" : "bg-secondary text-muted-foreground")} data-testid={`offer-status-${offer.code}`}>
      {!offer.active ? "Off" : left === "" ? "Ended" : left ? `Live · ends in ${left}` : "Live · no end date"}
    </span>
  );
};

const OfferRow = ({ offer, price, onSaved }) => {
  const [percent, setPercent] = useState(offer.percent);
  const [ends, setEnds] = useState(toLocal(offer.ends_at));
  const [active, setActive] = useState(offer.active);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/offers/${offer.code}`, { percent: Number(percent), ends_at: ends ? new Date(ends).toISOString() : null, active }, { withCredentials: true });
      toast.success("Offer saved");
      onSaved();
    } catch (e) { toast.error(errText(e)); } finally { setSaving(false); }
  };
  const finalPrice = (price * (100 - (Number(percent) || 0)) / 100).toFixed(2);
  return (
    <div className="flex flex-wrap items-end gap-4" data-testid={`offer-row-${offer.code}`}>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Link code</p>
        <p className="font-mono text-sm h-9 flex items-center">{offer.code}</p>
      </div>
      <div className="space-y-1 w-24">
        <p className="text-xs text-muted-foreground">% off</p>
        <Input type="number" min={1} max={90} value={percent} onChange={e => setPercent(e.target.value)} data-testid={`offer-percent-${offer.code}`} />
      </div>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Ends (optional)</p>
        <Input type="datetime-local" value={ends} onChange={e => setEnds(e.target.value)} data-testid={`offer-ends-${offer.code}`} />
      </div>
      <label className="flex items-center gap-2 h-9 text-sm">
        <Switch checked={active} onCheckedChange={setActive} data-testid={`offer-active-${offer.code}`} /> On
      </label>
      <div className="h-9 flex items-center text-sm text-muted-foreground">Pro for <span className="ml-1 font-semibold text-amber-400">${finalPrice}</span></div>
      <OfferStatus offer={offer} />
      <Button size="sm" onClick={save} disabled={saving} className="ml-auto" data-testid={`offer-save-${offer.code}`}><Save className="w-4 h-4 mr-1" /> Save</Button>
    </div>
  );
};

export const OffersCard = () => {
  const [data, setData] = useState(null);
  const load = () => axios.get(`${API}/admin/offers`, { withCredentials: true }).then(r => setData(r.data)).catch(e => toast.error(errText(e)));
  useEffect(() => { load(); }, []);
  if (!data) return null;
  return (
    <Card data-testid="offers-card">
      <CardHeader className="pb-2 pt-4 px-5">
        <CardTitle className="text-base font-[Outfit] flex items-center gap-2"><BadgePercent className="w-4 h-4 text-amber-400" /> Upgrade offers</CardTitle>
        <p className="text-xs text-muted-foreground">Used by links like /upgrade?offer=UPGRADE20. When the end date passes, the discount stops, offer banners disappear and the link shows "This offer has ended".</p>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-4">
        {data.offers.map(o => <OfferRow key={`${o.code}-${o.percent}-${o.ends_at}-${o.active}`} offer={o} price={data.price} onSaved={load} />)}
      </CardContent>
    </Card>
  );
};
