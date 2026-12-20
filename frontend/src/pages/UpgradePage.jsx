import { useState, useEffect, useCallback } from "react";
import { useLatestRelease, downloadLabel } from "@/lib/latestRelease";
import { useCountdown } from "@/hooks/useCountdown";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Crown, 
  Check, 
  RefreshCw, 
  Film, 
  FolderHeart,
  Star,
  Sparkles,
  ArrowLeft,
  CheckCircle,
  Gift,
  Tag,
  Copy,
  Users,
  Key,
  Download,
  ExternalLink,
  Monitor
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import axios from "axios";
import { tr, price, pct } from "@/lib/i18n";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const OFFER_KEY = "obsidian_cinema_pending_offer";

// Free tier feature list
const FREE_FEATURES = [
  tr("Organize up to 500 of your own files"),
  tr("Up to 3 collections"),
  tr("Basic features")
];

// Pro tier feature list
const PRO_FEATURES = [
  tr("No limit on library size"),
  tr("Unlimited collections"),
  tr("Priority support"),
  tr("Early access to new features")
];

// License Key Card Component for Pro users
function LicenseKeyCard({ user }) {
  const latestRel = useLatestRelease();
  const [licenseData, setLicenseData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  useEffect(() => {
    loadLicense();
  }, []);

  const loadLicense = async () => {
    try {
      const response = await axios.get(`${API}/license/my-license`, { withCredentials: true });
      setLicenseData(response.data);
    } catch (err) {
      console.error("Failed to load license:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const generateLicense = async () => {
    setIsGenerating(true);
    try {
      const response = await axios.post(`${API}/license/generate`, {}, { withCredentials: true });
      setLicenseData({
        has_license: true,
        ...response.data
      });
      toast.success(tr("License key generated!"));
    } catch (err) {
      console.error("Failed to generate license:", err);
      toast.error(tr("Failed to generate license key"));
    } finally {
      setIsGenerating(false);
    }
  };

  const copyLicenseKey = () => {
    if (licenseData?.license_key) {
      navigator.clipboard.writeText(licenseData.license_key);
      toast.success(tr("License key copied!"));
    }
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card className="border-blue-500/30">
          <CardContent className="py-8 flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="mb-6 space-y-4"
    >
      {/* Desktop App Download Card */}
      <Card className="bg-gradient-to-b from-purple-500/10 to-transparent border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-purple-400" />
            {tr("Download Desktop App")}
          </CardTitle>
          <CardDescription>
            {tr("Manage and play the movie files you already own, right from your Windows PC.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3">
            {/* Windows Download */}
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/>
                  </svg>
                </div>
                <div>
                  <p className="font-medium">{tr("Windows")}</p>
                  <p className="text-xs text-muted-foreground">{tr("Windows 10/11 (64-bit)")}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="gap-2"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = `${API}/download/windows`;
                  link.click();
                }}
                data-testid="download-windows-btn"
              >
                <Download className="w-4 h-4" />
                {downloadLabel(latestRel)}
              </Button>
            </div>
          </div>

          {/* Setup Guide Toggle */}
          <Button 
            variant="ghost" 
            className="w-full justify-between"
            onClick={() => setShowSetupGuide(!showSetupGuide)}
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              {tr("Installation & Setup Guide")}
            </span>
            <span className={`transition-transform ${showSetupGuide ? 'rotate-180' : ''}`}>▼</span>
          </Button>

          {showSetupGuide && (
            <div className="p-4 bg-secondary/30 rounded-lg space-y-4 text-sm">
              <div>
                <h4 className="font-medium text-foreground mb-2">{tr("1. Download & Install")}</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>{tr("• Download the installer above")}</li>
                  <li>{tr("• Run the .exe file and follow the wizard")}</li>
                  <li>{tr("• Choose your installation directory")}</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-foreground mb-2">{tr("2. Start Using (Free Tier)")}</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>{tr("• Launch Obsidian Cinema")}</li>
                  <li>{tr("• Click \"Continue with Free\" to start")}</li>
                  <li>{tr("• Free plan organizes up to 500 of your own files and 3 collections")}</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-foreground mb-2">{tr("3. Add Your Movie Folders")}</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>{tr("• Go to Directories in the sidebar")}</li>
                  <li>{tr("• Click \"Add Directory\"")}</li>
                  <li>{tr("• Browse to the folder holding your own movie files (e.g., S:\\Movies)")}</li>
                  <li>{tr("• Click \"Scan\" to add your files to the library")}</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-foreground mb-2">{tr("4. Fetch Movie Posters")}</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>{tr("• Go to Settings")}</li>
                  <li>{tr("• Add your TMDB API key (free at themoviedb.org)")}</li>
                  <li>{tr("• Click \"Fetch All Metadata\" to get posters")}</li>
                </ul>
              </div>

              <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <p className="text-purple-400 text-xs">
                  <strong>{tr("Upgrade to Pro:")}</strong> {tr("Enter a license key (from below) to remove the library size limit and unlock unlimited collections.")}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* License Key Card */}
      <Card className="bg-gradient-to-b from-blue-500/10 to-transparent border-blue-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5 text-blue-400" />
            {tr("Your License Key")}
          </CardTitle>
          <CardDescription>
            {tr("Use this key to activate the desktop app on your Windows PC.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {licenseData?.has_license ? (
            <>
              {/* License Key Display */}
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-secondary/50 rounded-lg border border-border font-mono text-sm text-center break-all">
                  {licenseData.license_key}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyLicenseKey}
                  className="h-12 w-12 shrink-0"
                  data-testid="copy-license-btn"
                >
                  <Copy className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{tr("Status:")}</span>
                {licenseData.is_activated ? (
                  <span className="flex items-center gap-1 text-green-400">
                    <Check className="w-4 h-4" />
                    {tr("Activated")}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-400">
                    <Key className="w-4 h-4" />
                    {tr("Ready to activate")}
                  </span>
                )}
              </div>

              {licenseData.is_activated && licenseData.activated_at && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{tr("Activated on:")}</span>
                  <span className="text-foreground">
                    {new Date(licenseData.activated_at).toLocaleDateString()}
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {tr("Generate a license key to use Obsidian Cinema on your desktop without needing to log in.")}
              </p>
              <Button 
                onClick={generateLicense}
                disabled={isGenerating}
                className="w-full gap-2 bg-blue-500 hover:bg-blue-600"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    {tr("Generating...")}
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4" />
                    {tr("Generate License Key")}
                  </>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function UpgradePage() {
  const latestRel = useLatestRelease();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(location.state?.user || null);
  const [limits, setLimits] = useState(null);
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [successLicense, setSuccessLicense] = useState(null);
  const [loadingLicense, setLoadingLicense] = useState(false);
  
  // Referral state
  const [referralCode, setReferralCode] = useState("");
  const [referralValid, setReferralValid] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [offer, setOffer] = useState(null);
  const [offerEnded, setOfferEnded] = useState(false);
  const offerLeft = useCountdown(offer?.ends_at);
  useEffect(() => {
    if (offerLeft === "") { setOffer(null); setOfferEnded(true); localStorage.removeItem(OFFER_KEY); }
  }, [offerLeft]);

  // ?offer=CODE (e.g. from an in-app banner) — remembered across sign-in
  useEffect(() => {
    const fromUrl = searchParams.get("offer");
    if (fromUrl) localStorage.setItem(OFFER_KEY, fromUrl.toUpperCase());
    const code = localStorage.getItem(OFFER_KEY);
    if (!code) return;
    axios.get(`${API}/offers/${encodeURIComponent(code)}`).then(r => {
      if (r.data.valid) setOffer(r.data);
      else { localStorage.removeItem(OFFER_KEY); if (r.data.ended) setOfferEnded(true); }
    }).catch(() => {});
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, limitsRes, pricingRes] = await Promise.all([
        axios.get(`${API}/auth/me`, { withCredentials: true }),
        axios.get(`${API}/user/limits`, { withCredentials: true }),
        axios.get(`${API}/pricing`)
      ]);
      setUser(userRes.data);
      setLimits(limitsRes.data);
      setPricing(pricingRes.data);
    } catch (err) {
      console.error("Failed to load data:", err);
      // Don't redirect to login if we're on the success page with a session_id
      const hasSessionId = searchParams.get("session_id");
      if (err.response?.status === 401 && !hasSessionId) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, searchParams]);

  const pollPaymentStatus = useCallback(async (sessionId, attempts = 0) => {
    const maxAttempts = 10;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      toast.error(tr("Payment status check timed out. Please refresh the page."));
      return;
    }

    try {
      const response = await axios.get(`${API}/stripe/checkout-status/${sessionId}`, {
        withCredentials: true
      });

      if (response.data.payment_status === "paid") {
        setPaymentSuccess(true);
        localStorage.removeItem(OFFER_KEY);
        toast.success(tr("Welcome to Pro! Your upgrade is complete."));
        // Try to reload user data and fetch license key
        try { await loadData(); } catch {}
        try {
          setLoadingLicense(true);
          const licRes = await axios.get(`${API}/license/my-license`, { withCredentials: true });
          if (licRes.data?.license_key) setSuccessLicense(licRes.data.license_key);
        } catch {} finally { setLoadingLicense(false); }
        window.history.replaceState({}, document.title, "/upgrade/success");
        return;
      } else if (response.data.status === "expired") {
        toast.error(tr("Payment session expired. Please try again."));
        return;
      }

      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    } catch (err) {
      console.error("Error checking payment status:", err);
      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    }
  }, [loadData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (sessionId) {
      pollPaymentStatus(sessionId);
    }
  }, [searchParams, pollPaymentStatus]);

  const validateReferralCode = async () => {
    if (!referralCode.trim()) {
      toast.error(tr("Please enter a referral code"));
      return;
    }

    setIsValidating(true);
    try {
      const response = await axios.get(`${API}/referral/validate/${referralCode.trim()}`);
      setReferralValid(response.data);
      
      if (response.data.valid) {
        setAppliedDiscount(response.data);
        toast.success(tr('{p} discount applied!', { p: price(response.data.discount) }));
      } else {
        toast.error(response.data.message || tr("Invalid referral code"));
        setAppliedDiscount(null);
      }
    } catch (err) {
      console.error("Referral validation error:", err);
      toast.error(tr("Failed to validate referral code"));
      setReferralValid({ valid: false });
      setAppliedDiscount(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleUpgrade = async () => {
    setIsProcessing(true);
    try {
      const originUrl = window.location.origin;
      const payload = { origin_url: originUrl };
      
      // Include referral code if valid
      if (appliedDiscount?.valid) {
        payload.referral_code = referralCode.trim();
      }
      if (offer) payload.offer_code = offer.code;
      
      const response = await axios.post(`${API}/stripe/create-checkout-session`, payload, { 
        withCredentials: true 
      });

      window.location.href = response.data.url;
    } catch (err) {
      console.error("Checkout error:", err);
      const errorMsg = err.response?.data?.detail || "Failed to start checkout. Please try again.";
      toast.error(errorMsg);
      setIsProcessing(false);
    }
  };

  const copyReferralCode = () => {
    if (user?.referral_code) {
      navigator.clipboard.writeText(user.referral_code);
      toast.success(tr("Referral code copied!"));
    }
  };

  // Show loading/verifying state when we have a session_id and are still checking
  const hasSessionId = searchParams.get("session_id");
  
  if (loading || (hasSessionId && !paymentSuccess)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          {hasSessionId && (
            <p className="text-muted-foreground">{tr("Verifying your payment...")}</p>
          )}
        </div>
      </div>
    );
  }

  // Already Pro user - show referral section
  if (user?.subscription_tier === "pro") {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8" data-testid="upgrade-page">
        <div className="hero-glow-bg" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {tr("Back to Library")}
          </Button>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-500/25">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold font-[Outfit] text-foreground mb-2">
              {tr("You're a Pro Member!")}
            </h1>
            <p className="text-muted-foreground">
              {tr("Enjoy no limit on library size, unlimited collections, and all premium features for your own collection.")}
            </p>
          </motion.div>

          {/* License Key Card - for Desktop App */}
          <LicenseKeyCard user={user} />
        </div>
      </div>
    );
  }

  // Payment success
  if (paymentSuccess) {
    const copyKey = () => {
      if (successLicense) {
        navigator.clipboard.writeText(successLicense);
        toast.success(tr("License key copied!"));
      }
    };

    return (
      <div className="min-h-screen bg-background p-4 md:p-8" data-testid="upgrade-success">
        <div className="hero-glow-bg" />
        <div className="relative z-10 max-w-lg mx-auto pt-8 md:pt-16">
          {/* Success header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/25">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold font-[Outfit] text-foreground mb-2">
              {tr("Welcome to Pro!")}
            </h1>
            <p className="text-muted-foreground">
              {tr("Your upgrade is complete. Here's how to get started:")}
            </p>
          </motion.div>

          {/* Step-by-step guide */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-4"
          >
            {/* Step 1: License Key */}
            <Card className="border-green-500/30 bg-green-500/5">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center shrink-0 font-bold text-sm">
                    1
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground mb-1">{tr("Copy your license key")}</h3>
                    {loadingLicense ? (
                      <div className="h-10 animate-pulse bg-secondary rounded-lg" />
                    ) : successLicense ? (
                      <div className="flex items-center gap-2">
                        <code className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm font-mono truncate" data-testid="success-license-key">
                          {successLicense}
                        </code>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={copyKey}
                          className="h-10 w-10 shrink-0 border-green-500/30 hover:bg-green-500/10"
                          data-testid="success-copy-license-btn"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {user 
                          ? tr("Sign in to your account dashboard to view your key.") 
                          : tr("Sign in to view your license key.")}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Download */}
            <Card className="border-border">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">{tr("Download the desktop app")}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {tr("Install on your Windows PC to scan your drives for the movie files you own.")}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = `${API}/download/windows`;
                        link.click();
                      }}
                      data-testid="success-download-btn"
                    >
                      <Download className="w-4 h-4" />
                      {downloadLabel(latestRel, "Download for Windows")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Activate */}
            <Card className="border-border">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-bold text-sm">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">{tr("Activate Pro in the app")}</h3>
                    <p className="text-sm text-muted-foreground">
                      {tr('Open Obsidian Cinema. On the Activation page (first launch) or go to Settings > License > Enter License Key, paste your key, and hit Activate.')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Bottom actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-col sm:flex-row gap-3 justify-center"
          >
            {user ? (
              <Button onClick={() => navigate("/")} className="gap-2" data-testid="go-to-dashboard-btn">
                <Monitor className="w-4 h-4" />
                {tr("Go to Dashboard")}
              </Button>
            ) : (
              <Button onClick={() => navigate("/login")} className="gap-2" data-testid="sign-in-btn">
                <Key className="w-4 h-4" />
                {tr("Sign in to your account")}
              </Button>
            )}
          </motion.div>

          <p className="text-xs text-muted-foreground text-center mt-6">
            {tr("You can always find your license key on your account dashboard.")}
          </p>
        </div>
      </div>
    );
  }

  const basePrice = pricing?.pro_tier?.price || 20;
  const displayPrice = offer ? offer.final_price : basePrice;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8" data-testid="upgrade-page">
      <div className="hero-glow-bg" />
      
      <div className="relative z-10 max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
          data-testid="back-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {tr("Back to Library")}
        </Button>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <Badge className="mb-4 bg-amber-500/20 text-amber-400 border-amber-500/30">
            <Sparkles className="w-3 h-3 mr-1" />
            {tr("One-time Payment")}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold font-[Outfit] text-foreground mb-3">
            {tr("Upgrade to")} <span className="text-amber-400">{tr("Pro")}</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            {tr("Manage a library of any size and unlimited collections with a single payment. Obsidian Cinema organizes and plays your own files — it does not provide movies.")}
          </p>
        </motion.div>

        {limits && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 p-4 rounded-xl bg-secondary/30 border border-border"
          >
            <h3 className="text-sm font-medium text-muted-foreground mb-3">{tr("Your Current Usage")}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Film className="w-4 h-4 text-primary" />
                  <span className="text-sm">{tr("Files in library")}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{limits.movies?.current || 0}</span>
                  <span className="text-muted-foreground text-sm">/ {limits.movies?.limit || "∞"}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FolderHeart className="w-4 h-4 text-primary" />
                  <span className="text-sm">{tr("Collections")}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{limits.collections?.current || 0}</span>
                  <span className="text-muted-foreground text-sm">/ {limits.collections?.limit || "∞"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Referral Code Input */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Free Tier */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Film className="w-5 h-5 text-muted-foreground" />
                  {tr("Free")}
                </CardTitle>
                <CardDescription>{tr("Basic features for getting started")}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{price(0)}</span>
                  <span className="text-muted-foreground ml-2">{tr("forever")}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {FREE_FEATURES.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-muted-foreground" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full mt-6" disabled>
                  {tr("Current Plan")}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Pro Tier */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full bg-gradient-to-b from-amber-500/10 to-transparent border-amber-500/30 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <Badge className="bg-amber-500 text-white">
                  <Star className="w-3 h-3 mr-1" />
                  {tr("Best Value")}
                </Badge>
              </div>
              
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  {tr("Pro")}
                </CardTitle>
                <CardDescription>{tr("No limits on your collection, forever")}</CardDescription>
                <div className="mt-4">
                  {offer && (
                    <div className="mb-2 flex items-center gap-2 flex-wrap">
                      <Badge className="bg-gradient-to-r from-pink-500 to-amber-500 text-white border-0" data-testid="upgrade-offer-badge">
                        {tr('{p} off — special offer', { p: pct(offer.percent) })}
                      </Badge>
                      {offerLeft && (
                        <span className="text-xs font-semibold text-pink-300 tabular-nums" data-testid="upgrade-offer-countdown">{tr("Ends in")} {offerLeft}</span>
                      )}
                    </div>
                  )}
                  {offerEnded && (
                    <p className="mb-2 text-xs text-muted-foreground" data-testid="upgrade-offer-ended">{tr("This offer has ended — Pro is available at the regular price.")}</p>
                  )}
                  {appliedDiscount?.valid || offer ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-amber-400">{price(displayPrice)}</span>
                      <span className="text-xl text-muted-foreground line-through" data-testid="upgrade-original-price">{price(basePrice)}</span>
                      <span className="text-muted-foreground">{tr("one-time")}</span>
                    </div>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-amber-400">{price(displayPrice)}</span>
                      <span className="text-muted-foreground ml-2">{tr("one-time")}</span>
                    </>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {PRO_FEATURES.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-amber-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button 
                  onClick={handleUpgrade}
                  disabled={isProcessing}
                  className="w-full mt-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  data-testid="upgrade-btn"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      {tr("Processing...")}
                    </>
                  ) : (
                    <>
                      <Crown className="w-4 h-4 mr-2" />
                      {tr('Upgrade to Pro')} {offer ? tr('- Save {p}!', { p: pct(offer.percent) }) : appliedDiscount?.valid && tr('- Save {p}!', { p: price(appliedDiscount.discount) })}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-10 text-center"
        >
          <p className="text-sm text-muted-foreground">
            {tr("Secure payment via Stripe • Instant activation • One-time purchase")}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
