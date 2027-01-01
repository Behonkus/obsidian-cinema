import { useState, useEffect, useCallback, Suspense } from "react";
import { t } from "@/lib/i18n";
import { LanguagePicker } from "@/components/LanguagePicker";
import { Outlet, NavLink, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { openUserGuide } from "@/lib/userGuide";
import { listBackups, scheduleDailyBackup } from "@/lib/backups";
import { 
  HardDrive,
  Film, 
  FolderOpen, 
  Settings, 
  Shield,
  Menu, 
  X,
  ChevronLeft,
  Search,
  FolderHeart,
  Crown,
  LogOut,
  User,
  Gift,
  Copy,
  Users,
  BarChart3,
  Key,
  ImageOff,
  SearchX,
  PenSquare,
  Library as LibraryIcon,
  StarOff,
  CalendarOff,
  Clock,
  AlertTriangle,
  Star,
  TagsIcon,
  Tv,
  BookOpen,
} from "lucide-react";
import { isSeries, setShowRoots, showRootsFrom } from "@/lib/multiPart";
import { readLibrary } from "@/lib/libraryStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";
import { useLicense } from "@/context/LicenseContext";
import { toast } from "sonner";
import StatusBar from "@/components/StatusBar";
import { NewsBanner } from "@/components/NewsBanner";
import { LicenseCheckBanner } from "@/components/LicenseCheckBanner";
import { LicenseMoveBanner } from "@/components/LicenseMoveBanner";

function BackupStatus() {
  const [lastBackup, setLastBackup] = useState(null);
  const [ago, setAgo] = useState('');

  useEffect(() => {
    var check = async function() {
      // Rolling backups on disk (cheap: read from the file names)
      var list = await listBackups();
      if (list.length) { setLastBackup(new Date(Math.max.apply(null, list.map(function(b) { return b.time; }))).toISOString()); return; }
      // Check metadata key (set when file backup succeeds)
      var meta = localStorage.getItem('obsidian_cinema_backup_meta');
      if (meta) {
        try {
          var m = JSON.parse(meta);
          if (m.date) { setLastBackup(m.date); return; }
        } catch {}
      }
      // Legacy localStorage backup
      var raw = localStorage.getItem('obsidian_cinema_backup_1');
      if (raw) {
        try {
          var snapLs = JSON.parse(raw);
          if (snapLs.date) { setLastBackup(snapLs.date); return; }
        } catch {}
      }
      setLastBackup(null);
    };
    check();
    var interval = setInterval(check, 60000);
    window.addEventListener('oc-backups-updated', check);
    return function() { clearInterval(interval); window.removeEventListener('oc-backups-updated', check); };
  }, []);

  useEffect(() => {
    if (!lastBackup) { setAgo(''); return; }
    var update = function() {
      var diff = Date.now() - new Date(lastBackup).getTime();
      var mins = Math.floor(diff / 60000);
      if (mins < 1) setAgo(t('just now'));
      else if (mins < 60) setAgo(t('{m}m ago', { m: mins }));
      else {
        var hrs = Math.floor(mins / 60);
        if (hrs < 24) setAgo(t('{h}h {m}m ago', { h: hrs, m: mins % 60 }));
        else {
          var days = Math.floor(hrs / 24);
          setAgo(t('{d}d ago', { d: days }));
        }
      }
    };
    update();
    var interval = setInterval(update, 60000);
    return function() { clearInterval(interval); };
  }, [lastBackup]);

  if (!lastBackup) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-orange-400">
        <AlertTriangle className="w-3 h-3" />
        <span>{t("No backup yet")}</span>
      </div>
    );
  }

  var d = new Date(lastBackup);
  var formatted = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{t("Last backup")}</span>
        <span className="text-foreground font-medium">{ago}</span>
      </div>
      <p className="text-[10px] text-muted-foreground/60">{formatted}</p>
    </div>
  );
}

function SidebarWidgets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stats, setStats] = useState({ total: 0, noPoster: 0, noRating: 0, noYear: 0, dirs: 0 });
  const activeQf = searchParams.get('qf');

  const refreshStats = useCallback(() => {
    try {
      const movies = readLibrary();
      const dirs = localStorage.getItem('obsidian_cinema_local_dirs');
      const dirList = dirs ? JSON.parse(dirs) : [];
      const dirCount = dirList.length;
      const cats = JSON.parse(localStorage.getItem('obsidian_cinema_dir_categories') || '{}');
      setShowRoots(showRootsFrom(cats));
      const favs = localStorage.getItem('obsidian_cinema_favorites');
      const favList = favs ? JSON.parse(favs) : [];
      const now = Date.now();
      const RECENT_LIMIT = 100;
      const moviesWithAdded = movies.filter(m => m.added_at).sort((a, b) => (b.added_at || 0) - (a.added_at || 0));
      const recentIds = new Set(moviesWithAdded.slice(0, RECENT_LIMIT).map(m => m.id));
      setStats({
        total: movies.length,
        noPoster: movies.filter(m => !m.poster_path).length,
        noRating: movies.filter(m => !m.rating).length,
        noYear: movies.filter(m => !m.year).length,
        noGenre: movies.filter(m => !m.genres || m.genres.length === 0).length,
        noMatch: movies.filter(m => !m.tmdb_id && !m.custom_entry).length,
        customCount: movies.filter(m => m.custom_entry).length,
        franchiseCount: new Set(movies.filter(m => m.collection_id && m.media_type !== 'tv').map(m => m.collection_id)).size,
        recentCount: recentIds.size,
        recentIds: recentIds,
        favCount: favList.length,
        tvCount: movies.filter(isSeries).length,
        dirs: dirCount
      });
    } catch {}
  }, []);

  const [offline, setOffline] = useState(() => window.__ocOffline || { titles: 0, drives: 0 });
  useEffect(() => {
    const on = (e) => setOffline(e.detail);
    window.addEventListener('oc-offline-drives', on);
    return () => window.removeEventListener('oc-offline-drives', on);
  }, []);

  useEffect(() => {
    refreshStats();
    window.addEventListener('oc-library-updated', refreshStats);
    const interval = setInterval(refreshStats, 60000);
    return () => { clearInterval(interval); window.removeEventListener('oc-library-updated', refreshStats); };
  }, [refreshStats]);

  const toggleFilter = (qf) => {
    if (activeQf === qf) {
      setSearchParams({});
    } else {
      setSearchParams({ qf });
    }
  };

  const qfBtn = (label, icon, qf, count) => (
    <button
      onClick={() => toggleFilter(qf)}
      className={`flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-xs transition-colors ${
        activeQf === qf
          ? 'bg-primary/20 text-primary'
          : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
      }`}
      data-testid={`qf-${qf}`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {activeQf === qf && (
        <span className="relative flex w-1.5 h-1.5" title={t("This filter is on")} data-testid={`qf-active-dot-${qf}`}>
          <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping [animation-duration:2s]" />
          <span className="relative w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
        </span>
      )}
      {count > 0 && <span className="text-[10px] opacity-70">{count}</span>}
    </button>
  );

  if (stats.total === 0) return null;

  return (
    <div className="px-3 mt-4 space-y-4 overflow-y-auto">
      {/* Divider */}
      <div className="border-t border-border/50" />

      {/* Quick Filters */}
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/50 mb-1.5 px-2">{t("Quick Filters")}</p>
        <div className="space-y-0.5">
          {qfBtn(t("Favorites"), <Star className="w-3.5 h-3.5" />, "favorites", stats.favCount)}
          {qfBtn(t("No Poster"), <ImageOff className="w-3.5 h-3.5" />, "no-poster", stats.noPoster)}
          {qfBtn(t("No Rating"), <StarOff className="w-3.5 h-3.5" />, "no-rating", stats.noRating)}
          {qfBtn(t("No Year"), <CalendarOff className="w-3.5 h-3.5" />, "no-year", stats.noYear)}
          {qfBtn(t("No Genre"), <TagsIcon className="w-3.5 h-3.5" />, "no-genre", stats.noGenre)}
          {qfBtn(t("No Match"), <SearchX className="w-3.5 h-3.5" />, "no-match", stats.noMatch)}
          {stats.customCount > 0 && qfBtn(t("Custom Entries"), <PenSquare className="w-3.5 h-3.5" />, "custom", stats.customCount)}
          {stats.franchiseCount > 0 && qfBtn(t("Franchises"), <LibraryIcon className="w-3.5 h-3.5 text-amber-400" />, "franchises", stats.franchiseCount)}
          {qfBtn(t("Recently Added"), <Clock className="w-3.5 h-3.5" />, "recent", stats.recentCount)}
          {offline.titles > 0 && qfBtn(t("Offline Drives"), <HardDrive className="w-3.5 h-3.5 text-amber-400" />, "offline", offline.titles)}
        </div>
      </div>

      {/* Data Backup Status */}
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/50 mb-1.5 px-2">{t("Data Backup")}</p>
        <div className="px-2 space-y-1">
          <BackupStatus />
        </div>
      </div>
    </div>
  );
}

function FreeTierBadge() {
  const [movieCount, setMovieCount] = useState(0);
  const FREE_LIMIT = 500;

  useEffect(() => {
    const check = () => {
      try {
        const movies = readLibrary();
        setMovieCount(movies.length);
      } catch {}
    };
    check();
    window.addEventListener('oc-library-updated', check);
    const interval = setInterval(check, 60000);
    return () => { clearInterval(interval); window.removeEventListener('oc-library-updated', check); };
  }, []);

  const remaining = Math.max(0, FREE_LIMIT - movieCount);
  const pct = Math.min(100, Math.round((movieCount / FREE_LIMIT) * 100));

  return (
    <NavLink
      to="/activate"
      className="block"
      data-testid="sidebar-free-badge"
    >
      <div className="px-3 py-2 rounded-lg bg-secondary/50 border border-border/50 hover:border-amber-500/30 transition-colors space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">{t("Free Version")}</span>
          <span className="text-[10px] text-muted-foreground">{movieCount}/{FREE_LIMIT}</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: pct + '%',
              background: pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : 'hsl(var(--primary))',
            }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground">
          {remaining > 0 ? t('{n} movies remaining', { n: remaining }) : t('Limit reached')}
          {' — '}
          <span className="text-amber-400 font-medium">{t("Upgrade to Pro")}</span>
        </p>
      </div>
    </NavLink>
  );
}


const Sidebar = ({ collapsed, setCollapsed, width, dragging, onResizeStart, onResetWidth, mobile, open, onClose }) => {
  const navigate = useNavigate();
  const { user, logout, isPro } = useAuth();
  const { isPro: isLicensePro } = useLicense();
  
  // Check if running in Electron
  const desktopMode = typeof window !== 'undefined' && window.electronAPI?.isElectron?.();

  // Unified Pro check: web auth OR desktop license context
  const isProUser = isPro || isLicensePro;
  
  // Different nav items for web vs desktop
  const isAdmin = user?.email === 'billrules@gmail.com';
  const baseNavItems = desktopMode 
    ? [
        { path: "/", icon: Film, label: t("Library") },
        { path: "/stats", icon: BarChart3, label: t("Stats") },
        { path: "/collections", icon: FolderHeart, label: t("Collections") },
        { path: "/?lobby=1", icon: Tv, label: t("Lobby Mode"), lobby: true },
        { path: "/settings", icon: Settings, label: t("Settings") },
      ]
    : [
        { path: "/", icon: Film, label: t("Dashboard") },
        { path: "/settings", icon: Settings, label: t("Settings") },
      ];
  const navItems = isAdmin
    ? [...baseNavItems, { path: "/admin", icon: Shield, label: t("Admin") }]
    : baseNavItems;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <motion.aside
      initial={false}
      animate={mobile ? { width, x: open ? 0 : -width - 16 } : { width: collapsed ? 80 : width, x: 0 }}
      transition={{ duration: dragging ? 0 : 0.3, ease: "easeInOut" }}
      className={"fixed left-0 top-0 h-full backdrop-blur-2xl border-r border-border z-50 flex flex-col py-6 " + (mobile ? "overflow-y-auto bg-background/95" : "bg-background/60")}
      data-testid="sidebar"
      aria-hidden={mobile && !open ? true : undefined}
      style={mobile && !open ? { visibility: "hidden", transition: "visibility 0s 0.3s" } : undefined}
    >
      {!collapsed && desktopMode && (
        <div
          onPointerDown={onResizeStart}
          onDoubleClick={onResetWidth}
          title="Drag to resize the sidebar · double-click to reset"
          className={'group absolute top-0 -right-1.5 h-full w-3 cursor-col-resize z-10 flex justify-center ' + (dragging ? 'oc-resizing' : '')}
          data-testid="sidebar-resize-handle"
        >
          <span className={'w-0.5 h-full transition-colors ' + (dragging ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/60')} />
        </div>
      )}
      {/* Logo */}
      <div className="px-4 mb-8 flex items-center justify-between">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Film className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold font-[Outfit] tracking-tight text-foreground">
                  Obsidian
                </h1>
                <p className="text-xs text-muted-foreground -mt-1">Cinema</p>
              </div>
              {!mobile && <div className="ml-auto"><LanguagePicker /></div>}
            </motion.div>
          )}
        </AnimatePresence>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={() => (mobile ? onClose() : setCollapsed(!collapsed))}
          className="hover:bg-white/5 text-muted-foreground hover:text-white"
          data-testid="toggle-sidebar-btn"
        >
          {mobile ? <X className="w-5 h-5" /> : collapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </Button>
      </div>

      {collapsed && <div className="-mt-6 mb-4 flex justify-center"><LanguagePicker compact /></div>}
      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg transition duration-200 ${
                isActive && !item.lobby
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              } ${collapsed ? "justify-center" : ""}`
            }
            data-testid={`nav-${item.label.toLowerCase().replace(/ /g, "-")}`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-medium text-sm whitespace-nowrap overflow-hidden"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
        <button type="button" onClick={() => { openUserGuide(); if (mobile) onClose(); }} title={t("User Guide")}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition duration-200 text-muted-foreground hover:bg-white/5 hover:text-white ${collapsed ? "justify-center" : ""}`}
          data-testid="nav-user-guide">
          <BookOpen className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium text-sm whitespace-nowrap overflow-hidden text-ellipsis">{t("User Guide")}</span>}
        </button>

        {/* Upgrade to Pro button (for free users) */}
        {user && !isProUser && (
          <NavLink
            to="/upgrade"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg transition duration-200 ${
                isActive
                  ? "bg-amber-500/20 text-amber-400"
                  : "bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-amber-400 hover:from-amber-500/20 hover:to-orange-500/20"
              } ${collapsed ? "justify-center" : ""}`
            }
            data-testid="nav-upgrade"
          >
            <Crown className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-medium text-sm whitespace-nowrap overflow-hidden"
                >
                  {t("Upgrade to Pro")}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        )}
      </nav>

      {/* Sidebar Widgets (desktop mode only) */}
      {desktopMode && !collapsed && <SidebarWidgets />}
      {desktopMode && collapsed && (
        <div className="px-3 mt-2 space-y-1">
          <NavLink to="/?qf=no-poster" className="flex justify-center p-2 rounded-lg text-muted-foreground hover:bg-white/5 hover:text-white" title="No Poster">
            <ImageOff className="w-4 h-4" />
          </NavLink>
          <NavLink to="/?qf=no-rating" className="flex justify-center p-2 rounded-lg text-muted-foreground hover:bg-white/5 hover:text-white" title="No Rating">
            <StarOff className="w-4 h-4" />
          </NavLink>
        </div>
      )}

      {/* User section */}
      <div className="px-3 mt-auto">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={`w-full ${collapsed ? "p-2 justify-center" : "justify-start px-3 py-3"} h-auto hover:bg-white/5`}
                data-testid="user-menu-btn"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.picture} alt={user.name} />
                  <AvatarFallback className="bg-primary/20 text-primary text-sm">
                    {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      className="ml-3 text-left overflow-hidden"
                    >
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate max-w-[120px]">
                          {user.name || "User"}
                        </p>
                        {isProUser && (
                          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs px-1.5 py-0">
                            <Crown className="w-3 h-3 mr-0.5" />
                            Pro
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate max-w-[140px]">
                        {user.email}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <DropdownMenuSeparator />
              {isProUser ? (
                <>
                  <DropdownMenuItem onClick={() => navigate("/upgrade")}>
                    <Key className="w-4 h-4 mr-2 text-amber-400" />
                    License Key
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => navigate("/upgrade")} className="text-amber-400">
                    <Crown className="w-4 h-4 mr-2" />
                    {t("Upgrade to Pro")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-4 space-y-2"
              >
                <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                  <p className="text-xs text-muted-foreground">
                    Powered by TMDB
                  </p>
                </div>
                {desktopMode && isProUser && (
                  <div
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20"
                    data-testid="sidebar-pro-badge"
                  >
                    <Crown className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="font-bold text-xs tracking-wide pro-shimmer">
                      PRO License Active
                    </span>
                  </div>
                )}
                {desktopMode && !isProUser && (
                  <FreeTierBadge />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </motion.aside>
  );
};

const SIDEBAR_WIDTH_KEY = 'obsidian_cinema_sidebar_width';
const SIDEBAR_DEFAULT = 256, SIDEBAR_MIN = 200, SIDEBAR_MAX = 400;
const clampWidth = (w) => Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, Math.round(w)));

// Sidebar width you can drag, remembered between sessions
function useSidebarWidth() {
  const [width, setWidth] = useState(() => clampWidth(Number(localStorage.getItem(SIDEBAR_WIDTH_KEY)) || SIDEBAR_DEFAULT));
  const [dragging, setDragging] = useState(false);
  useEffect(() => { localStorage.setItem(SIDEBAR_WIDTH_KEY, String(width)); }, [width]);
  const start = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    const move = (ev) => setWidth(clampWidth(ev.clientX));
    const up = () => {
      setDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }, []);
  return { width, dragging, start, reset: () => setWidth(SIDEBAR_DEFAULT) };
}

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const desktopMode = typeof window !== 'undefined' && !!window.electronAPI?.isElectron?.();
  const resizable = useSidebarWidth();
  // Adjustable sidebar width is a desktop-app feature; the website keeps the standard width
  const sb = desktopMode ? resizable : { ...resizable, width: SIDEBAR_DEFAULT, dragging: false };
  // Phones on the website: the sidebar slides in over the page instead of taking up its width
  const [phone, setPhone] = useState(() => !desktopMode && typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => scheduleDailyBackup(), []);
  useEffect(() => {
    if (desktopMode) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => { setPhone(e.matches); setMenuOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [desktopMode]);
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);
  const collapsed = phone ? false : sidebarCollapsed;
  const sideW = phone ? 0 : sidebarCollapsed ? 80 : sb.width;

  return (
    <div className={'min-h-screen bg-background' + (desktopMode ? ' pb-7' : '')}>
      <Sidebar collapsed={collapsed} setCollapsed={setSidebarCollapsed} width={phone ? Math.min(sb.width, 288) : sb.width} dragging={sb.dragging} onResizeStart={sb.start} onResetWidth={sb.reset}
        mobile={phone} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <AnimatePresence>
        {phone && menuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" data-testid="mobile-menu-backdrop" />
        )}
      </AnimatePresence>
      
      <motion.main
        initial={false}
        animate={{ marginLeft: sideW }}
        transition={{ duration: sb.dragging ? 0 : 0.3, ease: "easeInOut" }}
        className="min-h-screen min-w-0 overflow-x-clip"
      >
        {phone && (
          <div className="sticky top-0 z-30 flex items-center gap-3 px-4 h-14 border-b border-border bg-background/90 backdrop-blur-xl" data-testid="mobile-topbar">
            <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label={t("Menu")} data-testid="mobile-menu-btn"><Menu className="w-5 h-5" /></Button>
            <Film className="w-5 h-5 text-primary" />
            <span className="font-bold font-[Outfit] tracking-tight">Obsidian Cinema</span>
            <div className="ml-auto"><LanguagePicker tipAlign="right" /></div>
          </div>
        )}
        <NewsBanner />
        {desktopMode && <LicenseCheckBanner />}
        {desktopMode && <LicenseMoveBanner />}
        <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-sm text-muted-foreground" data-testid="page-loading">Loading…</div>}>
          <Outlet context={{ sidebarCollapsed }} />
        </Suspense>
      </motion.main>

      {desktopMode && <StatusBar left={sideW} dragging={sb.dragging} />}
    </div>
  );
}
