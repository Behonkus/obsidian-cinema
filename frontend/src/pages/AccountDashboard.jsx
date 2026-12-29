import { useState, useEffect } from "react";
import { useLatestRelease, formatSize } from "@/lib/latestRelease";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Download,
  Monitor,
  Crown,
  Key,
  ChevronRight,
  Copy,
  Gift,
  Users,
  HardDrive,
  FolderOpen,
  Film,
  Globe,
  Shield,
  CheckCircle,
  ExternalLink
} from "lucide-react";
import { DownloadGuideModal } from "../components/DownloadGuideModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import axios from "axios";
import { tr, price } from "@/lib/i18n";
import { MyComputers } from "@/components/account/MyComputers";
import { LanguageShowcase } from "@/components/LanguageShowcase";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AccountDashboard() {
  const latestRel = useLatestRelease();
  const { user, isPro } = useAuth();
  const navigate = useNavigate();
  const [licenseData, setLicenseData] = useState(null);
  const [loadingLicense, setLoadingLicense] = useState(false);

  useEffect(() => {
    if (isPro) {
      setLoadingLicense(true);
      axios.get(`${API}/license/my-license`, { withCredentials: true })
        .then(res => setLicenseData(res.data))
        .catch(() => setLicenseData({}))
        .finally(() => setLoadingLicense(false));
    }
  }, [isPro]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success(tr("Copied to clipboard!"));
  };

  const [showDownloadGuide, setShowDownloadGuide] = useState(false);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto space-y-8" data-testid="account-dashboard">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl md:text-4xl font-bold font-[Outfit] tracking-tight text-foreground">
          {user?.name ? tr('Welcome back, {name}', { name: user.name.split(' ')[0] }) : tr('Welcome back')}
        </h1>
        <p className="text-muted-foreground mt-1">
          {tr("Manage your account and download the desktop app")}
        </p>
      </motion.div>

      {/* Download Desktop App - Primary CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <Card className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 border-primary/30" data-testid="download-card">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/25 shrink-0">
                <Monitor className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-foreground">{tr("Obsidian Cinema Desktop App")}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tr('Scan your local drives, fetch movie posters from TMDB, and play movies with your default player. Works with drives like C: and D:, network shares, and USB drives.')}
                </p>
                <div className="flex flex-wrap gap-4 mt-3">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <HardDrive className="w-3.5 h-3.5 text-green-400" /> {tr("Local Drives")}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FolderOpen className="w-3.5 h-3.5 text-green-400" /> {tr("Network Shares")}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Film className="w-3.5 h-3.5 text-green-400" /> {tr("TMDB Posters")}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Shield className="w-3.5 h-3.5 text-green-400" /> {tr("Auto Updates")}
                  </span>
                </div>
              </div>
              <div className="shrink-0 w-full sm:w-auto flex flex-col items-center gap-1.5">
                <Button
                  size="lg"
                  className="w-full sm:w-auto whitespace-nowrap bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white gap-2"
                  onClick={() => setShowDownloadGuide(true)}
                  data-testid="download-desktop-btn"
                >
                  <Download className="w-5 h-5" />
                  {tr("Download for Windows")}
                  <ChevronRight className="w-4 h-4" />
                </Button>
                {latestRel && (
                  <p className="text-[11px] text-muted-foreground whitespace-nowrap" data-testid="download-desktop-meta">
                    v{latestRel.version}{latestRel.size_bytes ? ` · ${formatSize(latestRel.size_bytes)}` : ""} · Windows 10/11
                  </p>
                )}
              </div>
            </div>
            <LanguageShowcase compact />
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Subscription Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card data-testid="subscription-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-lg">{tr("Subscription")}</span>
                {isPro ? (
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                    <Crown className="w-3 h-3 mr-1" /> {tr("Pro")}
                  </Badge>
                ) : (
                  <Badge variant="secondary">{tr("Free")}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isPro ? (
                <>
                  <div className="space-y-2">
                    {[tr("No limit on library size"), tr("Unlimited collections"), tr("Priority support"), tr("Early access to new features")].map((feature) => (
                      <div key={feature} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground pt-2 border-t border-border/50">
                    {tr("Lifetime access — no recurring charges")}
                  </p>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Film className="w-4 h-4 text-muted-foreground" />
                      <span>{tr("Organize up to 500 of your own files")}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FolderOpen className="w-4 h-4 text-muted-foreground" />
                      <span>{tr("Up to 3 collections")}</span>
                    </div>
                  </div>
                  <Button
                    className="w-full bg-amber-500 hover:bg-amber-600 text-black font-medium"
                    onClick={() => navigate('/upgrade')}
                    data-testid="upgrade-btn"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    {tr('Upgrade to Pro — {p}', { p: price(25) })}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* License Key / Referral */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          {isPro ? (
            <Card data-testid="license-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Key className="w-5 h-5 text-primary" />
                  {tr("License Key")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingLicense || !licenseData ? (
                  <div className="space-y-3" data-testid="license-loading">
                    <div className="h-10 animate-pulse bg-secondary rounded-lg" />
                    <div className="h-3 w-2/3 animate-pulse bg-secondary/70 rounded" />
                    <div className="h-14 animate-pulse bg-secondary/50 rounded-md" />
                  </div>
                ) : licenseData?.license_key ? (
                  <>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm font-mono truncate">
                        {licenseData.license_key}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(licenseData.license_key)}
                        data-testid="copy-license-btn"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {tr("Enter this key in the desktop app to unlock Pro features")}
                    </p>
                    {licenseData.activated_machine_id && (
                      <div className="flex items-center gap-1.5 text-xs text-green-400">
                        <CheckCircle className="w-3 h-3" />
                        {tr("Activated on a device")}
                      </div>
                    )}
                    <MyComputers />
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {tr("Your license key will appear here after purchase")}
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card data-testid="account-info-card">
              <CardHeader>
                <CardTitle className="text-lg">{tr("Account")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  {user?.picture && (
                    <img src={user.picture} alt="" className="w-10 h-10 rounded-full" />
                  )}
                  <div>
                    <p className="font-medium text-foreground">{user?.name}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-border/50">
                  <p className="text-xs text-muted-foreground">
                    {tr("Signed in with Google")}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* Web Portal Notice */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-2 text-xs text-muted-foreground p-4 rounded-lg bg-secondary/30 border border-border/30"
      >
        <Globe className="w-4 h-4 shrink-0" />
        <span>
          {tr('This web portal is for account management, payments, and license keys. To scan and manage your movie library, download and use the desktop app.')}
        </span>
      </motion.div>

      <DownloadGuideModal
        open={showDownloadGuide}
        onClose={() => setShowDownloadGuide(false)}
        onDownload={() => {
          const link = document.createElement('a');
          link.href = `${API}/download/windows`;
          link.click();
        }}
      />
    </div>
  );
}
