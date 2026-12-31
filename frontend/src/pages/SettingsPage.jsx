import { useState, useEffect } from "react";
import { openUserGuide } from "@/lib/userGuide";
import { OPEN_TOUR_EVENT, latestTourVersion } from "@/lib/tourSlides";
import packageJson from "../../package.json";
import { HelpLink } from "@/components/HelpLink";
import { BookOpen, ChevronRight } from "lucide-react";
import { EffectsSetting } from "@/components/EffectsSetting";
import { PerformanceCheck } from "@/components/PerformanceCheck";
import { useNavigate } from "react-router-dom";
import { useLicense } from "@/context/LicenseContext";
import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon,
  Key,
  CheckCircle,
  XCircle,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Save,
  HardDrive,
  Info,
  Download,
  Sparkles,
  Palette,
  Check,
  AlertTriangle,  Trash2,
  Users,
  FolderArchive,
  Upload,
  Clock,
  ChevronDown,
  Tag,
  Copy,
  Mail,
  Crown,
  Link2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import axios from "axios";
import { THEMES, applyTheme, THEME_STORAGE_KEY } from "@/components/ThemeSelector";
import { ClapperAnimation } from "@/components/FunEffects";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { tr, trn } from "@/lib/i18n";
import { isAbsolutePath } from "@/components/DirectoryDropdowns";
import { BackupRestorePanel } from "@/components/tools/BackupRestorePanel";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Check if running in Electron
const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron?.();
};

function TmdbSetupGuide() {
  const [open, setOpen] = useState(false);
  const steps = [
    { num: 1, text: <>Go to <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{tr("themoviedb.org/signup")}</a> {tr("and create a free account.")}</> },
    { num: 2, text: <>After logging in, go to <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Settings &gt; API</a>.</> },
    { num: 3, text: tr("Click \"Create\" or \"Request an API Key\" and select \"Developer\".") },
    { num: 4, text: "Accept the terms of use." },
    { num: 5, text: <>Fill in the required fields:<ul className="mt-1.5 ml-4 space-y-1 list-disc text-muted-foreground"><li><span className="text-foreground">{tr("Application Name:")}</span> {tr("Personal Movie Library")}</li><li><span className="text-foreground">{tr("Application URL:")}</span> N/A</li><li><span className="text-foreground">{tr("Application Summary:")}</span> {tr("Personal app for my movie collection.")}</li></ul></> },
    { num: 6, text: tr("Copy the \"API Key (v3 auth)\" value and paste it in the field above.") },
  ];

  return (
    <div className="border border-border/50 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
        data-testid="tmdb-setup-guide-toggle"
      >
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5" />
          {tr("How to get your free TMDB API key")}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-3 pb-3 pt-1 border-t border-border/30 space-y-2" data-testid="tmdb-setup-guide-content">
          {steps.map((s) => (
            <div key={s.num} className="flex gap-2.5 text-sm">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 text-primary text-xs font-semibold flex items-center justify-center mt-0.5">{s.num}</span>
              <span className="text-muted-foreground">{s.text}</span>
            </div>
          ))}
          <p className="text-xs text-muted-foreground/70 mt-2 pl-7">{tr("The TMDB API is completely free for personal use. No credit card required.")}</p>
        </div>
      )}
    </div>
  );
}





export default function SettingsPage() {
  const navigate = useNavigate();
  const { isPro, license, licenseStatus } = useLicense();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tmdbKey, setTmdbKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);
  
  // Desktop app state
  const [currentTheme, setCurrentTheme] = useState(function() {
    return localStorage.getItem(THEME_STORAGE_KEY) || 'crimson';
  });
  const [gridSize, setGridSize] = useState(function() {
    return localStorage.getItem('obsidian_cinema_grid_size') || 'medium';
  });
  const [customColor, setCustomColor] = useState(function() {
    return localStorage.getItem('obsidian_cinema_custom_color') || '#e11d48';
  });
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearPostersConfirm, setShowClearPostersConfirm] = useState(false);
  const [showClearCollectionsConfirm, setShowClearCollectionsConfirm] = useState(false);
  const [posterCount, setPosterCount] = useState(0);
  const [collectionsList, setCollectionsList] = useState([]);
  const [appVersion, setAppVersion] = useState(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [castFetching, setCastFetching] = useState(false);
  const [castProgress, setCastProgress] = useState(0);
  const [castTotal, setCastTotal] = useState(0);
  const [castStatusText, setCastStatusText] = useState('');
  const [genreFetching, setGenreFetching] = useState(false);
  const [genreProgress, setGenreProgress] = useState(0);
  const [genreTotal, setGenreTotal] = useState(0);
  const [genreStatusText, setGenreStatusText] = useState('');

  useEffect(() => {
    loadData();
    
    // Load local poster count and collections (defer heavy parsing)
    setTimeout(() => {
      try {
        const savedMovies = localStorage.getItem('obsidian_cinema_local_movies');
        if (savedMovies) {
          const movies = JSON.parse(savedMovies);
          setPosterCount(movies.filter(m => m.poster_path).length);
        }
        const savedCols = localStorage.getItem('obsidian_cinema_collections');
        if (savedCols) {
          setCollectionsList(JSON.parse(savedCols));
        }
      } catch (e) {}
      
      
    }, 100);

    // Get app version if in Electron
    if (isElectron()) {
      window.electronAPI.getAppVersion().then(version => {
        setAppVersion(version);
      });
      
      // Listen for update status
      const unsubscribeUpdates = window.electronAPI.onUpdateStatus(({ status, data }) => {
        setUpdateStatus({ status, data });
        
        if (status === 'available') {
          setIsCheckingUpdate(false);
          toast.success(tr("Update v{v0} is available!", { v0: data.version }), {
            description: tr("Go to Settings → App Updates to download it."),
            duration: 8000,
          });
        } else if (status === 'downloading' && data) {
          setIsCheckingUpdate(false);
          setDownloadProgress(data.percent || 0);
        } else if (status === 'downloaded') {
          setIsCheckingUpdate(false);
          toast.success(tr("Update downloaded! Ready to install."));
        } else if (status === 'not-available') {
          setIsCheckingUpdate(false);
          toast.info(tr("You're running the latest version!"));
        } else if (status === 'error') {
          setIsCheckingUpdate(false);
          // Toast is handled by handleCheckForUpdates if triggered from button
          // This covers auto-check on startup
        } else {
          setIsCheckingUpdate(false);
        }
      });
      
      return () => {
        if (typeof unsubscribeUpdates === 'function') unsubscribeUpdates();
      };
    }
  }, []);

  const loadData = async () => {
    // Show page immediately with local data — don't wait for server
    const localTmdbKey = localStorage.getItem('obsidian_cinema_tmdb_key') || '';
    setSettings({
      tmdb_configured: Boolean(localTmdbKey),
      tmdb_key_masked: localTmdbKey ? '*'.repeat(8) + '...' + localTmdbKey.slice(-4) : null
    });
    setLoading(false);

    // Then try to enrich with server data in background
    try {
      const settingsRes = await axios.get(`${API}/settings`, { timeout: 5000 });
      const serverSettings = settingsRes.data;
      serverSettings.tmdb_configured = Boolean(localTmdbKey);
      serverSettings.tmdb_key_masked = localTmdbKey ? '*'.repeat(8) + '...' + localTmdbKey.slice(-4) : null;
      setSettings(serverSettings);
    } catch (err) {
      // Already showing local data, no action needed
    }
  };

  const handleTestKey = async () => {
    if (!tmdbKey.trim()) {
      toast.error(tr("Please enter an API key to test"));
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    try {
      // Test directly against TMDB API — no server needed
      const resp = await fetch(`https://api.themoviedb.org/3/configuration?api_key=${encodeURIComponent(tmdbKey.trim())}`);
      if (resp.ok) {
        setTestResult({ valid: true, message: "API key is valid! Connected to TMDB." });
        toast.success(tr("API key is valid!"));
      } else {
        setTestResult({ valid: false, message: "Invalid API key — TMDB rejected it." });
        toast.error(tr("Invalid API key"));
      }
    } catch (err) {
      toast.error(tr("Failed to test API key"));
      setTestResult({ valid: false, message: "Connection error" });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveKey = async () => {
    if (!tmdbKey.trim()) {
      toast.error(tr("Please enter an API key"));
      return;
    }

    setIsSaving(true);
    try {
      // Save locally only — never to the shared server
      localStorage.setItem('obsidian_cinema_tmdb_key', tmdbKey.trim());
      toast.success(tr("TMDB API key saved locally!"));
      setTmdbKey("");
      setTestResult(null);
      // Refresh local settings display
      setSettings(prev => ({
        ...prev,
        tmdb_configured: true,
        tmdb_key_masked: '*'.repeat(8) + '...' + tmdbKey.trim().slice(-4)
      }));
    } catch (err) {
      toast.error(tr("Failed to save API key"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCheckForUpdates = async () => {
    if (!isElectron()) return;
    
    setIsCheckingUpdate(true);
    setUpdateStatus(null);
    
    try {
      const result = await window.electronAPI.checkForUpdates();
      if (result?.status === 'dev-mode') {
        toast.info(tr("Update checks are not available in development mode"));
        setIsCheckingUpdate(false);
      } else if (result?.status === 'error') {
        setUpdateStatus({ status: 'error', data: { message: result.message, errorType: result.errorType } });
        if (result.errorType === 'no-release' || result.errorType === 'missing-artifact') {
          toast.error(tr("No update available to download from GitHub."));
        } else if (result.errorType === 'rate-limit') {
          toast.error(tr("GitHub rate limit reached. Try again in a few minutes."));
        } else if (result.errorType === 'network') {
          toast.error(tr("Network error — check your internet connection."));
        } else {
          toast.error(result.message || "Could not check for updates.");
        }
        setIsCheckingUpdate(false);
      }
      // If status is 'checking', the onUpdateStatus listener will handle subsequent updates
    } catch (err) {
      toast.error(tr("Could not check for updates."));
      setUpdateStatus({ status: 'error', data: { message: err.message, errorType: 'unknown' } });
      setIsCheckingUpdate(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <ClapperAnimation text={tr("Loading settings...")} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8" data-testid="settings-page">
      {/* Hero glow effect */}
      <div className="hero-glow-bg" />
      
      {/* Header */}
      <div className="relative z-10 mb-5">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl md:text-4xl font-bold font-[Outfit] tracking-tight text-foreground">
            {tr("Settings")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {tr("Configure your Obsidian Cinema preferences")}
          </p>
        </motion.div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4 flex flex-col">
        {/* TMDB API Key Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-card border-border h-full">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Key className="w-4 h-4 text-primary" />
                {tr("TMDB API Key")}
                <HelpLink chapter="tmdb" label={tr("Getting a free TMDB API key")} />
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 space-y-3">
              {/* Current Status */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{tr("Status:")}</span>
                {settings?.tmdb_configured ? (
                  <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {tr("Configured")}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-orange-500/20 text-orange-400">
                    <XCircle className="w-3 h-3 mr-1" />
                    {tr("Not Configured")}
                  </Badge>
                )}
              </div>
              
              {settings?.tmdb_key_masked && (
                <div className="text-sm text-muted-foreground">
                  Current key: <code className="bg-secondary px-2 py-0.5 rounded">{settings.tmdb_key_masked}</code>
                </div>
              )}
              
              <Separator />
              
              {/* API Key Input */}
              <div className="space-y-2">
                <Label htmlFor="tmdb-key">
                  {settings?.tmdb_configured ? tr("Update API Key") : tr("Enter API Key")}
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="tmdb-key"
                      type={showKey ? "text" : "password"}
                      placeholder={tr("Enter your TMDB API key")}
                      value={tmdbKey}
                      onChange={(e) => {
                        setTmdbKey(e.target.value);
                        setTestResult(null);
                      }}
                      className="pr-10 font-mono text-sm"
                      data-testid="tmdb-key-input"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full"
                      onClick={() => setShowKey(!showKey)}
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Test Result */}
              {testResult && (
                <div className={`p-3 rounded-lg ${testResult.valid ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                  <div className="flex items-center gap-2">
                    {testResult.valid ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400" />
                    )}
                    <span className={`text-sm ${testResult.valid ? 'text-green-400' : 'text-red-400'}`}>
                      {testResult.message}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleTestKey}
                  disabled={!tmdbKey.trim() || isTesting}
                  className="flex-1"
                  data-testid="test-key-btn"
                >
                  {isTesting ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-2" />
                  )}
                  {tr("Test Key")}
                </Button>
                <Button
                  onClick={handleSaveKey}
                  disabled={!tmdbKey.trim() || isSaving}
                  className="flex-1 bg-primary hover:bg-primary/90"
                  data-testid="save-key-btn"
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {tr("Save Key")}
                </Button>
              </div>
              
              {/* Help Link */}
              <div className="pt-2">
                <a
                  href="https://www.themoviedb.org/settings/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  {tr("Get a free TMDB API key")}
                </a>
              </div>
              
              {/* TMDB Setup Guide */}
              <TmdbSetupGuide />
              
              {/* Cached posters info */}
              {settings?.cached_posters > 0 && (
                <div className="pt-2 text-sm text-muted-foreground">
                  <HardDrive className="w-3 h-3 inline mr-1" />
                  {tr('{n} posters cached locally', { n: settings.cached_posters })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* License Status Card - Desktop Only */}
        {isElectron() && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.23 }}
          >
            <Card className="bg-card border-border">
              <CardHeader className="pb-1 pt-3 px-4">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  {tr("License")}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                {isPro ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                        <Crown className="w-3 h-3 mr-1" /> {tr("Pro Active")}
                      </Badge>
                    </div>
                    {license?.license_key && (
                      <p className="text-xs text-muted-foreground font-mono">
                        {license.license_key.substring(0, 20)}...
                      </p>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => navigate('/activate')}
                      data-testid="manage-license-btn"
                    >
                      {tr("Manage License")}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {tr("You're on the free tier (up to 500 of your own files, 3 collections). Have a license key?")}
                    </p>
                    <Button
                      size="sm"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs"
                      onClick={() => navigate('/activate')}
                      data-testid="activate-license-btn"
                    >
                      <Crown className="w-3.5 h-3.5 mr-1.5" />
                      {tr("Enter License Key")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-muted-foreground"
                      onClick={() => {
                        if (isElectron()) {
                          window.electronAPI.openExternal(`${process.env.REACT_APP_BACKEND_URL}/upgrade`);
                        }
                      }}
                      data-testid="buy-license-btn"
                    >
                      <ExternalLink className="w-3 h-3 mr-1.5" />
                      {tr("Purchase Pro License")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* App Updates Card - Desktop Only */}
        {isElectron() && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-card border-border">
              <CardHeader className="pb-1 pt-3 px-4">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  {tr("App Updates")}
                </CardTitle>
              </CardHeader>              <CardContent className="px-4 pb-3 space-y-3">
                {/* Current Version */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{tr("Current Version:")}</span>
                  <Badge variant="secondary" className="font-mono">
                    v{appVersion || '1.0.0'}
                  </Badge>
                </div>
                
                {/* Update Status */}
                {updateStatus && (
                  <div className={`p-3 rounded-lg ${
                    updateStatus.status === 'available' || updateStatus.status === 'downloading'
                      ? 'bg-purple-500/10 border border-purple-500/20' 
                      : updateStatus.status === 'downloaded'
                      ? 'bg-green-500/10 border border-green-500/20'
                      : updateStatus.status === 'not-available'
                      ? 'bg-green-500/10 border border-green-500/20'
                      : 'bg-secondary/30 border border-border'
                  }`}>
                    {updateStatus.status === 'available' && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Download className="w-4 h-4 text-purple-400" />
                          <span className="text-sm text-purple-300">
                            Update v{updateStatus.data?.version} is available!
                          </span>
                        </div>
                        <Button
                          onClick={() => {
                            if (window.electronAPI.downloadUpdate) {
                              window.electronAPI.downloadUpdate();
                            }
                          }}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                          size="sm"
                          data-testid="download-update-btn"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          {tr("Download Update")}
                        </Button>
                      </div>
                    )}
                    {updateStatus.status === 'downloading' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-purple-300">{tr("Downloading update...")}</span>
                          <span className="font-medium text-purple-300">{Math.round(downloadProgress)}%</span>
                        </div>
                        <Progress value={downloadProgress} className="h-2" />
                      </div>
                    )}
                    {updateStatus.status === 'not-available' && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-green-300">
                          {tr("You're running the latest version")}
                        </span>
                      </div>
                    )}
                    {updateStatus.status === 'downloaded' && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-green-300">
                            {tr("Update downloaded! Ready to install.")}
                          </span>
                        </div>
                        <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20">
                          <p className="text-xs text-amber-300">
                            {tr("The app will close completely and reopen with the new version. This is normal — it is not a crash.")}
                          </p>
                        </div>
                        <Button
                          onClick={() => {
                            setUpdateStatus({ status: 'installing' });
                            setTimeout(() => {
                              window.electronAPI.installUpdate();
                            }, 2000);
                          }}
                          className="w-full bg-green-600 hover:bg-green-700 text-white mt-2"
                          size="sm"
                          data-testid="install-update-btn"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          {tr("Restart & Install Update")}
                        </Button>
                      </div>
                    )}
                    {updateStatus.status === 'installing' && (
                      <div className="space-y-2 py-2">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-5 h-5 animate-spin text-primary" />
                          <span className="text-sm font-medium text-foreground">
                            {tr("Installing update...")}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                          {tr("The app will close and reopen automatically. This is normal.")}
                        </p>
                      </div>
                    )}
                    {updateStatus.status === 'error' && (
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                          <div className="space-y-1">
                            <span className="text-sm text-orange-300 block">
                              {updateStatus.data?.errorType === 'no-release' && 'No published release found on GitHub.'}
                              {updateStatus.data?.errorType === 'missing-artifact' && 'GitHub release is missing update files.'}
                              {updateStatus.data?.errorType === 'rate-limit' && 'GitHub API rate limit reached.'}
                              {updateStatus.data?.errorType === 'network' && 'Could not connect to GitHub.'}
                              {(!updateStatus.data?.errorType || updateStatus.data?.errorType === 'unknown') && (updateStatus.data?.message || 'Could not check for updates.')}
                            </span>
                            {(updateStatus.data?.errorType === 'no-release' || updateStatus.data?.errorType === 'missing-artifact') && (
                              <p className="text-xs text-muted-foreground">
                                The developer needs to publish a release with <code className="text-orange-300/70">electron-builder</code> {tr("to enable auto-updates.")}
                              </p>
                            )}
                            {updateStatus.data?.errorType === 'rate-limit' && (
                              <p className="text-xs text-muted-foreground">{tr("Try again in a few minutes.")}</p>
                            )}
                            {updateStatus.data?.errorType === 'network' && (
                              <p className="text-xs text-muted-foreground">{tr("Check your internet connection and try again.")}</p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => {
                            if (isElectron()) {
                              window.electronAPI.openExternal('https://github.com/Behonkus/obsidian-cinema/releases');
                            } else {
                              window.open('https://github.com/Behonkus/obsidian-cinema/releases', '_blank');
                            }
                          }}
                          data-testid="manual-download-btn"
                        >
                          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                          {tr("Download Manually from GitHub")}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Check for Updates Button */}
                <Button
                  onClick={handleCheckForUpdates}
                  disabled={isCheckingUpdate}
                  variant="outline"
                  className="w-full"
                >
                  {isCheckingUpdate ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      {tr("Checking...")}
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      {tr("Check for Updates")}
                    </>
                  )}
                </Button>
                
                <p className="text-xs text-muted-foreground text-center">
                  {tr("Check manually to see if a new version is available")}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {isElectron() && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.29 }} className="flex-1">
            <PerformanceCheck />
          </motion.div>
        )}
        </div>
        <div className="space-y-4 flex flex-col">

        {/* Appearance Card - Desktop Only */}
        {isElectron() && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="bg-card border-border">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" />
                {tr("Appearance")}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 space-y-3">
              {/* Color Theme */}
              <div>
                <Label className="text-xs font-medium mb-2 block">{tr("Color Theme")}</Label>
                <div className="space-y-2">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1.5">{tr("Solid")}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {THEMES.filter(function(t) { return !t.id.startsWith('pastel') && !t.id.startsWith('muted') && t.id !== 'rainbow' && t.id !== 'disco' && t.id !== 'icecream'; }).map(function(theme) {
                        var active = currentTheme === theme.id;
                        return (
                          <button
                            key={theme.id}
                            onClick={function() {
                              setCurrentTheme(theme.id);
                              localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                              applyTheme(theme.id);
                            }}
                            className={'w-7 h-7 rounded-full border-2 transition flex items-center justify-center ' + (active ? 'border-foreground scale-110' : 'border-transparent hover:scale-105')}
                            style={{ background: theme.preview }}
                            title={tr(theme.name)}
                            data-testid={'settings-theme-' + theme.id}
                          >
                            {active && <Check className="w-3 h-3 text-white drop-shadow-md" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1.5">{tr("Pastel")}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {THEMES.filter(function(t) { return t.id.startsWith('pastel'); }).map(function(theme) {
                        var active = currentTheme === theme.id;
                        return (
                          <button
                            key={theme.id}
                            onClick={function() {
                              setCurrentTheme(theme.id);
                              localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                              applyTheme(theme.id);
                            }}
                            className={'w-7 h-7 rounded-full border-2 transition flex items-center justify-center ' + (active ? 'border-foreground scale-110' : 'border-transparent hover:scale-105')}
                            style={{ background: theme.preview }}
                            title={tr(theme.name)}
                            data-testid={'settings-theme-' + theme.id}
                          >
                            {active && <Check className="w-3 h-3 text-white drop-shadow-md" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1.5">{tr("Professional")}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {THEMES.filter(function(t) { return t.id.startsWith('muted'); }).map(function(theme) {
                        var active = currentTheme === theme.id;
                        return (
                          <button
                            key={theme.id}
                            onClick={function() {
                              setCurrentTheme(theme.id);
                              localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                              applyTheme(theme.id);
                            }}
                            className={'w-7 h-7 rounded-full border-2 transition flex items-center justify-center ' + (active ? 'border-foreground scale-110' : 'border-transparent hover:scale-105')}
                            style={{ background: theme.preview }}
                            title={tr(theme.name)}
                            data-testid={'settings-theme-' + theme.id}
                          >
                            {active && <Check className="w-3 h-3 text-white drop-shadow-md" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1.5">{tr("Special")}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {THEMES.filter(function(t) { return t.id === 'rainbow' || t.id === 'disco' || t.id === 'icecream'; }).map(function(theme) {
                        var active = currentTheme === theme.id;
                        return (
                          <button
                            key={theme.id}
                            onClick={function() {
                              setCurrentTheme(theme.id);
                              localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                              applyTheme(theme.id);
                            }}
                            className={'h-7 px-4 rounded-full border-2 transition flex items-center justify-center gap-1.5 text-[11px] font-bold text-black ' + (active ? 'border-foreground' : 'border-transparent hover:scale-[1.02]')}
                            style={{ background: theme.preview }}
                            title={tr(theme.name)}
                            data-testid={'settings-theme-' + theme.id}
                          >
                            {active && <Check className="w-3 h-3 drop-shadow-md" />}
                            {tr(theme.name)}
                          </button>
                        );
                      })}
                      <div className="relative">
                        <button
                          onClick={function() {
                            document.getElementById('custom-color-picker').click();
                          }}
                          className={'h-7 px-3 rounded-full border-2 transition flex items-center gap-1.5 text-[11px] font-medium ' + (currentTheme === 'custom' ? 'border-foreground' : 'border-border hover:border-primary/30')}
                          title={tr("Custom color")}
                          data-testid="settings-theme-custom"
                        >
                          <div className="w-4 h-4 rounded-full border border-border/50" style={{ background: customColor }} />
                          {tr("Custom")}
                          {currentTheme === 'custom' && <Check className="w-3 h-3 text-primary" />}
                        </button>
                        <input
                          id="custom-color-picker"
                          type="color"
                          value={customColor}
                          onChange={function(e) {
                            var hex = e.target.value;
                            setCustomColor(hex);
                            setCurrentTheme('custom');
                            localStorage.setItem('obsidian_cinema_custom_color', hex);
                            localStorage.setItem(THEME_STORAGE_KEY, 'custom');
                            applyTheme('custom');
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          data-testid="custom-color-input"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Poster Size */}
              <div className="flex items-center gap-3">
                <Label className="text-xs font-medium">{tr("Poster Size")}</Label>
                <div className="inline-flex rounded-full border border-border p-0.5 bg-secondary/40">
                  {[
                    { key: 'small', label: 'S' },
                    { key: 'medium', label: 'M' },
                    { key: 'large', label: 'L' },
                  ].map(function(size) {
                    var active = gridSize === size.key;
                    return (
                      <button
                        key={size.key}
                        onClick={function() {
                          setGridSize(size.key);
                          localStorage.setItem('obsidian_cinema_grid_size', size.key);
                        }}
                        className={'w-9 h-7 rounded-full text-xs font-medium transition-colors ' + (active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
                        data-testid={'settings-grid-' + size.key}
                      >
                        {size.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        )}

        {isElectron() && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.275 }} className="flex-1">
            <EffectsSetting />
          </motion.div>
        )}
        </div>

        {/* Library Management Card - Desktop Only */}
        {isElectron() && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="md:col-span-2"
        >
          <Card className="bg-card border-destructive/30">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                {tr("Library Management")}
                <HelpLink chapter="backups" label={tr("Backups and restoring")} />
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
              {/* Recently Deleted */}
              <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
                <div>
                  <p className="font-medium text-foreground text-sm">{tr("Recently Deleted")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {tr("Movies removed are kept for 30 days. No files on disk are affected.")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={function() { navigate('/?view=trash'); }}
                  data-testid="settings-recently-deleted-btn"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {tr("View Recently Deleted")}
                </Button>
              </div>

              {/* Collection Management */}
              <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
                <div>
                  <p className="font-medium text-foreground text-sm">{tr("Collections")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {collectionsList.length > 0
                      ? `${collectionsList.length} collection${collectionsList.length > 1 ? 's' : ''} in your library.`
                      : tr('No collections created.')}
                  </p>
                </div>
                {collectionsList.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {collectionsList.map(function(col) {
                        return (
                          <div key={col.id} className="flex items-center gap-1 px-2 py-1 rounded-md bg-secondary border border-border text-xs">
                            <span>{col.name}</span>
                            <span className="text-muted-foreground">({col.movie_ids?.length || 0})</span>
                            <button
                              onClick={function() {
                                var updated = collectionsList.filter(function(c) { return c.id !== col.id; });
                                setCollectionsList(updated);
                                localStorage.setItem('obsidian_cinema_collections', JSON.stringify(updated));
                                toast.success(tr("Collection \"") + col.name + '" deleted');
                              }}
                              className="ml-1 text-muted-foreground hover:text-destructive transition-colors"
                              title={'Delete ' + col.name}
                              data-testid={'settings-delete-col-' + col.id}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={function() { setShowClearCollectionsConfirm(true); }}
                      data-testid="settings-clear-collections-btn"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {tr("Delete All Collections")}
                    </Button>
                  </div>
                )}
              </div>

              {/* Fetch Cast Data */}
              <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
                <div>
                  <p className="font-medium text-foreground text-sm">{tr("Cast Data")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {castFetching
                      ? 'Fetching cast... ' + castProgress + ' of ' + castTotal + ' movies'
                      : castStatusText || (function() {
                        var saved = localStorage.getItem('obsidian_cinema_local_movies');
                        var all = saved ? JSON.parse(saved) : [];
                        var withCast = all.filter(function(m) { return m.cast && m.cast.length > 0; }).length;
                        var needCast = all.filter(function(m) { return m.tmdb_id && (!m.cast || m.cast.length === 0); }).length;
                        if (needCast > 0) return withCast + ' movies have cast data. ' + needCast + ' can be fetched from TMDB.';
                        if (withCast > 0) return tr('All {n} movies with TMDB data have cast info.', { n: withCast });
                        return 'No cast data available. Fetch posters first to get TMDB IDs.';
                      })()
                    }
                  </p>
                  {castFetching && castTotal > 0 && (
                    <div className="mt-2 w-full bg-secondary rounded-full h-2 overflow-hidden" data-testid="cast-progress-bar">
                      <div
                        className="h-full bg-primary rounded-full transition-[width] duration-300"
                        style={{ width: Math.round((castProgress / castTotal) * 100) + '%' }}
                      />
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  disabled={castFetching}
                  onClick={async function() {
                    var tmdbKey = localStorage.getItem('obsidian_cinema_tmdb_key');
                    if (!tmdbKey) { toast.error(tr("Add your TMDB API key first")); return; }
                    var saved = localStorage.getItem('obsidian_cinema_local_movies');
                    var all = saved ? JSON.parse(saved) : [];
                    var need = all.filter(function(m) { return m.tmdb_id && (!m.cast || m.cast.length === 0); });
                    if (need.length === 0) { toast.info(tr("All movies with TMDB data already have cast info")); return; }
                    setCastFetching(true);
                    setCastProgress(0);
                    setCastTotal(need.length);
                    setCastStatusText('');
                    var fetched = 0;
                    for (var i = 0; i < need.length; i++) {
                      try {
                        var resp = await fetch('https://api.themoviedb.org/3/movie/' + need[i].tmdb_id + '/credits?api_key=' + tmdbKey);
                        var data = await resp.json();
                        if (data.cast) {
                          need[i].cast = data.cast.slice(0, 5).map(function(c) {
                            return { name: c.name, character: c.character, profile_path: c.profile_path ? 'https://image.tmdb.org/t/p/w185' + c.profile_path : null };
                          });
                          fetched++;
                        }
                      } catch (e) {}
                      setCastProgress(i + 1);
                      if (i < need.length - 1) await new Promise(function(r) { setTimeout(r, 250); });
                    }
                    var updated = all.map(function(m) {
                      var match = need.find(function(n) { return n.id === m.id; });
                      return match ? match : m;
                    });
                    localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(updated)); window.dispatchEvent(new Event('oc-library-updated'));
                    setCastFetching(false);
                    setCastStatusText('Done! Cast fetched for ' + fetched + ' of ' + need.length + ' movies.');
                    toast.success(tr('Cast fetched for {n} movies', { n: fetched }));
                  }}
                  data-testid="settings-fetch-cast-btn"
                >
                  {castFetching ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Users className="w-4 h-4 mr-2" />
                  )}
                  {castFetching ? tr('Fetching... ({a}/{b})', { a: castProgress, b: castTotal }) : tr('Fetch Cast Data')}
                </Button>
              </div>

              {/* Fetch Genre Data */}
              <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
                <div>
                  <p className="font-medium text-foreground text-sm">{tr("Genre Data")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {genreFetching
                      ? 'Fetching genres... ' + genreProgress + ' of ' + genreTotal + ' movies'
                      : genreStatusText || (function() {
                        var saved = localStorage.getItem('obsidian_cinema_local_movies');
                        var all = saved ? JSON.parse(saved) : [];
                        var withGenre = all.filter(function(m) { return m.genres && m.genres.length > 0; }).length;
                        var needGenre = all.filter(function(m) { return m.tmdb_id && (!m.genres || m.genres.length === 0); }).length;
                        if (needGenre > 0) return withGenre + ' movies have genre data. ' + needGenre + ' can be fetched from TMDB.';
                        if (withGenre > 0) return tr('All {n} movies with TMDB data have genre info.', { n: withGenre });
                        return 'No genre data available. Fetch posters first to get TMDB IDs.';
                      })()
                    }
                  </p>
                  {genreFetching && genreTotal > 0 && (
                    <div className="mt-2 w-full bg-secondary rounded-full h-2 overflow-hidden" data-testid="genre-progress-bar">
                      <div
                        className="h-full bg-primary rounded-full transition-[width] duration-300"
                        style={{ width: Math.round((genreProgress / genreTotal) * 100) + '%' }}
                      />
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  disabled={genreFetching}
                  onClick={async function() {
                    var tmdbKey = localStorage.getItem('obsidian_cinema_tmdb_key');
                    if (!tmdbKey) { toast.error(tr("Add your TMDB API key first")); return; }
                    var saved = localStorage.getItem('obsidian_cinema_local_movies');
                    var all = saved ? JSON.parse(saved) : [];
                    var need = all.filter(function(m) { return m.tmdb_id && (!m.genres || m.genres.length === 0); });
                    if (need.length === 0) { toast.info(tr("All movies with TMDB data already have genre info")); return; }
                    setGenreFetching(true);
                    setGenreProgress(0);
                    setGenreTotal(need.length);
                    setGenreStatusText('');
                    var fetched = 0;
                    for (var i = 0; i < need.length; i++) {
                      try {
                        var resp = await fetch('https://api.themoviedb.org/3/movie/' + need[i].tmdb_id + '?api_key=' + tmdbKey);
                        var data = await resp.json();
                        if (data.genres && data.genres.length > 0) {
                          need[i].genres = data.genres.map(function(g) { return g.name; });
                          fetched++;
                        }
                      } catch (e) {}
                      setGenreProgress(i + 1);
                      if (i < need.length - 1) await new Promise(function(r) { setTimeout(r, 250); });
                    }
                    var updated = all.map(function(m) {
                      var match = need.find(function(n) { return n.id === m.id; });
                      return match ? match : m;
                    });
                    localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(updated)); window.dispatchEvent(new Event('oc-library-updated'));
                    setGenreFetching(false);
                    setGenreStatusText('Done! Genres fetched for ' + fetched + ' of ' + need.length + ' movies.');
                    toast.success(tr('Genres fetched for {n} movies', { n: fetched }));
                  }}
                  data-testid="settings-fetch-genre-btn"
                >
                  {genreFetching ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Tag className="w-4 h-4 mr-2" />
                  )}
                  {genreFetching ? tr('Fetching... ({a}/{b})', { a: genreProgress, b: genreTotal }) : tr('Fetch Genre Data')}
                </Button>
              </div>

              {/* Poster Cache — critical */}
              <div className="p-3 rounded-lg border border-destructive/20 bg-secondary/30 space-y-2">
                <div>
                  <p className="font-medium text-foreground text-sm">{tr("Poster Cache")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {posterCount > 0
                      ? tr('{n} posters cached. Clearing removes URLs only — movies and metadata remain.', { n: posterCount })
                      : tr('No poster data cached.')}
                  </p>
                </div>
                {posterCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive border-destructive/30 hover:bg-destructive/10"
                    onClick={function() { setShowClearPostersConfirm(true); }}
                    data-testid="settings-clear-posters-btn"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {tr('Clear All Posters ({n})', { n: posterCount })}
                  </Button>
                )}
              </div>

              {/* Reset Library — most critical */}
              <div className="p-3 rounded-lg border border-destructive/20 bg-destructive/5 space-y-2">
                <div>
                  <p className="font-medium text-destructive text-sm">{tr("Reset Entire Library")}</p>
                  <p className="text-xs text-foreground font-medium mt-1">
                    {tr("Your actual movie files on disk are never touched.")}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {tr("Clears the app's internal database only — movie list, collections, poster data, and directories. Start fresh.")}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={function() { setShowResetConfirm(true); }}
                  data-testid="settings-clear-library-btn"
                >
                  {tr("Reset Library Database")}
                </Button>
              </div>


              {/* Backup & Restore — spans full width */}
              <div className="col-span-full">
                <BackupRestorePanel />
              </div>

              </div>
            </CardContent>
          </Card>
        </motion.div>
        )}

        {/* About Card - Desktop Only */}
        {isElectron() && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="md:col-span-2"
        >
          <Card className="bg-card border-border">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                {tr("About Obsidian Cinema")}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3 p-3 rounded-lg bg-primary/5 border border-primary/20" data-testid="settings-user-guide">
                <div className="flex items-center gap-3 min-w-0">
                  <BookOpen className="w-5 h-5 text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{tr("User Guide")}</p>
                    <p className="text-xs text-muted-foreground">{tr("Step-by-step help for adding folders, TV shows, drives, backups and troubleshooting.")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={openUserGuide} data-testid="settings-user-guide-btn">
                    <BookOpen className="w-4 h-4" /> {tr("Open User Guide")}
                  </Button>
                  {latestTourVersion(packageJson.version) && (
                    <Button size="sm" variant="outline" className="gap-1.5" onClick={() => window.dispatchEvent(new Event(OPEN_TOUR_EVENT))} data-testid="settings-replay-tour-btn">
                      <Sparkles className="w-4 h-4" /> {tr("What's New tour")}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    title={tr("Questions, feedback, or feature requests?")}
                    onClick={() => {
                      if (isElectron()) {
                        window.electronAPI.openExternal('mailto:obsidiancinemaplus@gmail.com?subject=Obsidian Cinema Feedback');
                      } else {
                        window.open('mailto:obsidiancinemaplus@gmail.com?subject=Obsidian Cinema Feedback', '_blank');
                      }
                    }}
                    data-testid="contact-email-btn"
                  >
                    <Mail className="w-3.5 h-3.5" /> {tr("Contact Us")}
                  </Button>
                </div>
              </div>
              <div className="mb-3 flex flex-wrap items-center gap-1.5" data-testid="settings-new-in-version">
                <span className="text-xs font-semibold text-primary mr-1">{tr("New in v{v}:", { v: packageJson.version })}</span>
                {[tr('12 languages'), tr('Movie details in your language'), tr('Daily backups'), tr('Library care tools'), tr('Five new poster looks'), tr('Pro works offline')].map(f => (
                  <span key={f} className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-foreground/90 border border-primary/20">{f}</span>
                ))}
              </div>
              <details className="group" data-testid="settings-feature-list">
                <summary className="cursor-pointer select-none text-xs text-muted-foreground hover:text-foreground transition-colors list-none flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" /> {tr("See everything Obsidian Cinema can do")}
                </summary>
              <div className="grid md:grid-cols-3 gap-4 text-xs mt-3">
                <div>
                  <h4 className="font-medium text-foreground mb-2">{tr("Library")}</h4>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>{tr("• Scan local, USB & network folders (UNC paths)")}</li>
                    <li>{tr("• Updates itself when files are added or removed")}</li>
                    <li>{tr("• TMDB posters, metadata, cast & story tags")}</li>
                    <li>{tr("• Movies, TV shows & multi-part titles")}</li>
                    <li>{tr("• Folder types, groups & drive names")}</li>
                    <li>{tr("• Pinned toolbar, 13 sorts & poster sizes")}</li>
                    <li>{tr("• Quick filters with a clear reminder")}</li>
                    <li>{tr("• Resizable sidebar")}</li>
                    <li>{tr("• Plays in your default player")}</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">{tr("Smart Features")}</h4>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>{tr("• Smart Search: find films by what happens")}</li>
                    <li>{tr("• Franchise Vault: series, missing parts & watch in order")}</li>
                    <li>{tr("• Match Helper, custom entries & Mark as custom entry")}</li>
                    <li>{tr("• Auto-made posters & video-still posters")}</li>
                    <li>{tr("• Manage genres: create, rename, merge, colours")}</li>
                    <li>{tr("• AI movie suggestions")}</li>
                    <li>{tr("• Duplicate detection & merging")}</li>
                    <li>{tr("• Collections, favourites & 30-day trash")}</li>
                    <li>{tr("• Backup, export & restore")}</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">{tr("Stats & Fun")}</h4>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>{tr("• Animated stats, charts & Binge Clock")}</li>
                    <li>{tr("• Franchises, cast & director insights")}</li>
                    <li>{tr("• Lobby Mode with effects, Coming Soon & clock")}</li>
                    <li>{tr("• New Arrivals shelf & Pick something for me")}</li>
                    <li>{tr("• Flip, zoom-pop or slide-up movie cards")}</li>
                    <li>{tr("• 31 colour themes & visual effects")}</li>
                    <li>{tr("• In-app updates & What's New tour")}</li>
                    <li>{tr("• MP4, MKV, AVI, MOV, WMV & more")}</li>
                  </ul>
                </div>
              </div>
              </details>
            </CardContent>
          </Card>
        </motion.div>
        )}
      </div>

      {/* Reset Library Confirmation */}
      <AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">{tr("Reset entire library database?")}</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <span className="block p-2 bg-secondary rounded text-foreground text-sm font-medium">{tr("Your actual movie files are completely safe. Nothing on your hard drive will be touched.")}</span>
              <span className="block">{tr("This will clear the app's internal database only — your scanned movie list, poster data, collections, and directories will be removed from Obsidian Cinema so you can start fresh.")}</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={function() {
                localStorage.removeItem('obsidian_cinema_local_movies');
                localStorage.removeItem('obsidian_cinema_local_dirs');
                localStorage.removeItem('obsidian_cinema_trash');
                setShowResetConfirm(false);
                toast.success(tr("Library database has been reset"));
              }}
              data-testid="confirm-reset-library-btn"
            >
              {tr("Yes, Reset Everything")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear Posters Confirmation */}
      <AlertDialog open={showClearPostersConfirm} onOpenChange={setShowClearPostersConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Clear all poster data?")}</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove poster URLs from all {posterCount} movies. Movie titles, metadata, and files on disk are not affected. You can re-fetch posters afterwards.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={function() {
                try {
                  var saved = localStorage.getItem('obsidian_cinema_local_movies');
                  if (saved) {
                    var movies = JSON.parse(saved);
                    var cleared = movies.map(function(m) { var copy = Object.assign({}, m); delete copy.poster_path; return copy; });
                    localStorage.setItem('obsidian_cinema_local_movies', JSON.stringify(cleared)); window.dispatchEvent(new Event('oc-library-updated'));
                  }
                  setPosterCount(0);
                  setShowClearPostersConfirm(false);
                  toast.success(tr("All poster data cleared"));
                } catch (e) {
                  toast.error(tr("Failed to clear posters"));
                }
              }}
              data-testid="confirm-clear-posters-btn"
            >
              {tr("Clear Posters")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear Collections Confirmation */}
      <AlertDialog open={showClearCollectionsConfirm} onOpenChange={setShowClearCollectionsConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Delete all collections?")}</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete all {collectionsList.length} collections. Movies themselves will not be removed from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={function() {
                localStorage.setItem('obsidian_cinema_collections', JSON.stringify([]));
                setCollectionsList([]);
                setShowClearCollectionsConfirm(false);
                toast.success(tr("All collections deleted"));
              }}
              data-testid="confirm-clear-collections-btn"
            >
              {tr("Delete All")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
