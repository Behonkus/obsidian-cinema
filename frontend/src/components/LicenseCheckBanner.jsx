import { useEffect, useRef, useState } from "react";
import { ShieldCheck, WifiOff, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLicense } from "@/context/LicenseContext";
import { tr } from "@/lib/i18n";

// Explains the one-time online licence check; shows a short "confirmed" note once it passes
export const LicenseCheckBanner = () => {
  const { licenseStatus, license, machineId, validateLicenseWithServer } = useLicense();
  const [confirmed, setConfirmed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);
  const wasWaiting = useRef(false);

  // Only show the "needs a check" notice if the check takes a while, so online users don't see a flash
  useEffect(() => {
    if (licenseStatus !== "unverified") { setShowWaiting(false); return undefined; }
    const t = setTimeout(() => setShowWaiting(true), 4000);
    return () => clearTimeout(t);
  }, [licenseStatus]);

  useEffect(() => {
    if (licenseStatus === "unverified") wasWaiting.current = true;
    else if (licenseStatus === "valid" && wasWaiting.current) { wasWaiting.current = false; setConfirmed(true); }
  }, [licenseStatus]);

  const checkNow = async () => {
    if (!license?.license_key) return;
    setChecking(true);
    await validateLicenseWithServer(license.license_key, machineId);
    setChecking(false);
  };

  if (confirmed) {
    return (
      <div className="mx-4 mt-3 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm" data-testid="license-confirmed-banner">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span className="flex-1">{tr("Licence confirmed. Pro now keeps working offline on this computer.")}</span>
        <button onClick={() => setConfirmed(false)} aria-label={tr("Dismiss")} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="license-confirmed-dismiss"><X className="w-4 h-4" /></button>
      </div>
    );
  }
  if (licenseStatus !== "unverified" || !showWaiting) return null;
  return (
    <div className="mx-4 mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm" data-testid="license-check-banner">
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span className="flex-1 min-w-[220px]">{tr("Your Pro licence needs a one-time online check after this update. Connect to the internet and it will be confirmed automatically. After that, Pro keeps working offline.")}</span>
      <Button size="sm" variant="outline" onClick={checkNow} disabled={checking} data-testid="license-check-now-btn">
        {checking && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}{tr("Check now")}
      </Button>
    </div>
  );
};
