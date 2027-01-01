import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLicense } from "../context/LicenseContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { toast } from "sonner";
import { Key, CheckCircle2, AlertCircle, ExternalLink, Copy, Loader2, Film, Sparkles } from "lucide-react";
import { tr, price } from "@/lib/i18n";

// Licence server replies, listed so the translator includes them
export const LICENSE_MESSAGES = [
  tr("Invalid license key. Please check and try again."),
  tr("License activated successfully! Enjoy Obsidian Cinema Pro."),
  tr("License deactivated. You can now activate it on another device."),
  tr("License has been deactivated"),
  tr("License is activated on a different device"),
  tr("License is not currently activated on any device"),
  tr("License key generated! Use this key to activate the desktop app."),
  tr("License key not found"),
  tr("No license key found. Pro subscription required."),
  tr("This license is already activated on another device. Please deactivate it first or contact support."),
  tr("This license key has been deactivated. Please contact support."),
];

export default function LicenseActivationPage() {
  const navigate = useNavigate();
  const { license, licenseStatus, activateLicense, deactivateLicense, machineId, isDesktopApp, setFreeTier } = useLicense();
  const [licenseKey, setLicenseKey] = useState("");
  const [isActivating, setIsActivating] = useState(false);

  const handleActivate = async () => {
    if (!licenseKey.trim()) {
      toast.error(tr("Please enter a license key"));
      return;
    }

    setIsActivating(true);
    const result = await activateLicense(licenseKey);
    setIsActivating(false);

    if (result.success) {
      localStorage.setItem('obsidian_cinema_is_pro', 'true');
      toast.success(tr(result.message || ''));
      setLicenseKey("");
      navigate("/");
    } else {
      toast.error(tr(result.message || ''));
    }
  };

  const handleContinueFree = () => {
    // Set free tier mode and continue to app
    localStorage.setItem('obsidian_cinema_is_pro', 'false');
    if (setFreeTier) {
      setFreeTier();
    }
    toast.success(tr("Welcome! You're using the free tier (up to 500 of your own files, 3 collections)"));
    navigate("/");
  };

  const handleDeactivate = async () => {
    const result = await deactivateLicense();
    if (result.success) {
      toast.success(tr(result.message || ''));
    } else {
      toast.error(tr(result.message || ''));
    }
  };

  const copyMachineId = () => {
    navigator.clipboard.writeText(machineId || "");
    toast.success(tr("Machine ID copied to clipboard"));
  };

  const openPurchasePage = () => {
    // Open the web version to purchase a license
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(`${process.env.REACT_APP_BACKEND_URL}/upgrade`);
    } else {
      window.open(`${process.env.REACT_APP_BACKEND_URL}/upgrade`, '_blank');
    }
  };

  if (!isDesktopApp) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>{tr("Web Version")}</CardTitle>
            <CardDescription>
              License activation is only available in the desktop app.
              Use Google Sign-in to access your account on the web.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // License is valid - show status
  if (licenseStatus === 'valid' && license) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <Card className="w-full max-w-md border-green-500/30">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <CardTitle className="text-green-500">{tr("License Activated")}</CardTitle>
            <CardDescription>
              {tr("Your Obsidian Cinema Pro license is active on this device.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{tr("Email")}</span>
                <span className="font-medium">{license.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{tr("License Key")}</span>
                <span className="font-mono text-xs">{license.license_key?.substring(0, 20)}...</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{tr("Status")}</span>
                <span className="text-green-500 font-medium">{tr("Pro - No library limit")}</span>
              </div>
            </div>

            <Button 
              className="w-full"
              onClick={() => navigate("/")}
            >
              {tr("Continue to Library")}
            </Button>

            <Button 
              variant="outline" 
              className="w-full text-destructive hover:text-destructive"
              onClick={handleDeactivate}
            >
              {tr("Deactivate License")}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              {tr("Deactivating will allow you to use your license on another device.")}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // License not activated - show activation form with free option
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
            <Film className="w-8 h-8 text-primary" />
          </div>
          <CardTitle>{tr("Welcome to Obsidian Cinema")}</CardTitle>
          <CardDescription>
            {tr("Choose how you'd like to use the app")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Free Tier Option */}
          <div className="p-4 rounded-lg border border-border bg-secondary/30 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{tr("Free Tier")}</h3>
              <span className="text-xs text-muted-foreground">{tr("No license needed")}</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>{tr("• Organize up to 500 of your own files")}</li>
              <li>{tr("• Up to 3 collections")}</li>
              <li>{tr("• Full local drive access")}</li>
            </ul>
            <Button 
              variant="outline"
              className="w-full"
              onClick={handleContinueFree}
            >
              <Film className="w-4 h-4 mr-2" />
              {tr("Continue with Free")}
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                {tr("Or remove the library limit")}
              </span>
            </div>
          </div>

          {/* Pro License Option */}
          <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-amber-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                {tr("Pro License")}
              </h3>
              <span className="text-xs text-amber-400">{tr("No limits on your collection")}</span>
            </div>
            
            <div className="space-y-2">
              <Input
                placeholder={tr("OBSIDIAN-XXXX-XXXX-XXXX-XXXX")}
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                className="font-mono text-center tracking-wider text-sm"
              />
              <Button 
                className="w-full bg-amber-500 hover:bg-amber-600 text-black"
                onClick={handleActivate}
                disabled={isActivating || !licenseKey.trim()}
              >
                {isActivating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {tr("Activating...")}
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4 mr-2" />
                    {tr("Activate Pro License")}
                  </>
                )}
              </Button>
            </div>

            {licenseStatus === 'unverified' && (
              <div className="flex items-center gap-2 text-amber-400 text-sm" data-testid="license-unverified-notice">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {tr("Connect to the internet once to confirm your Pro licence. After that, Pro keeps working offline.")}
              </div>
            )}

            {licenseStatus === 'invalid' && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="w-4 h-4" />
                {tr("Invalid or expired license key")}
              </div>
            )}

            <Button 
              variant="ghost" 
              className="w-full text-amber-400 hover:text-amber-300"
              onClick={openPurchasePage}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {tr('Get a license key ({p})', { p: price(25) })}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
