import { useState } from "react";
import { Laptop, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLicense } from "@/context/LicenseContext";
import { tr, LOCALE } from "@/lib/i18n";

// Licence is bound to another computer: grace-period reminder, or Free with a one-click move
export const LicenseMoveBanner = () => {
  const { licenseStatus, mismatch, moveLicenseHere } = useLicense();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!mismatch || (licenseStatus !== "grace" && licenseStatus !== "moved")) return null;

  const grace = licenseStatus === "grace";
  const until = mismatch.graceUntil ? new Date(mismatch.graceUntil).toLocaleDateString(LOCALE, { day: "numeric", month: "long" }) : "";
  const move = async () => {
    setBusy(true); setError("");
    const res = await moveLicenseHere();
    setBusy(false);
    if (!res.success) setError(res.message);
  };

  return (
    <div className={`mx-4 mt-3 rounded-xl border px-4 py-2.5 text-sm ${grace ? "border-amber-500/30 bg-amber-500/10" : "border-primary/30 bg-primary/10"}`} data-testid="license-move-banner">
      <div className="flex flex-wrap items-center gap-3">
        <Laptop className={`w-4 h-4 shrink-0 ${grace ? "text-amber-400" : "text-primary"}`} />
        <span className="flex-1 min-w-[220px]" data-testid="license-move-message">
          {grace
            ? tr("Your Pro licence is active on another computer. Pro stays on here until {d}. Move the licence here to keep it.", { d: until })
            : tr("Your Pro licence is active on another computer. Move it here to use Pro on this computer.")}
        </span>
        <Button size="sm" onClick={move} disabled={busy} data-testid="license-move-here-btn">
          {busy && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}{tr("Move my licence here")}
        </Button>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{tr("The other computer switches to Free. A licence can be moved once every 7 days.")}</p>
      {error && <p className="mt-1.5 text-xs text-destructive" data-testid="license-move-error">{error}</p>}
    </div>
  );
};
