import { useEffect, useState } from "react";
import axios from "axios";
import { useLicense } from "@/context/LicenseContext";
import { BannerStrip } from "@/components/BannerStrip";
import packageJson from "../../package.json";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DISMISSED_KEY = "obsidian_cinema_dismissed_banners";
const REFRESH_MS = 3 * 60 * 60 * 1000;

const getDismissed = () => { try { return JSON.parse(localStorage.getItem(DISMISSED_KEY)) || []; } catch { return []; } };

// Admin-sent news banner shown at the top of the desktop app
export const NewsBanner = () => {
  const { isDesktopApp, machineId, isPro, license } = useLicense();
  const [banners, setBanners] = useState([]);
  const [dismissed, setDismissed] = useState(getDismissed);

  useEffect(() => {
    if (!isDesktopApp) return undefined;
    const load = () => axios.post(`${API}/banners/active`, {
      machine_id: machineId || "", version: packageJson.version, is_pro: !!isPro, license_key: license?.license_key || null,
    }, { timeout: 8000 }).then(r => setBanners(r.data?.banners || [])).catch(() => {});
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [isDesktopApp, machineId, isPro, license?.license_key]);

  const banner = banners.find(b => !dismissed.includes(b.id));
  if (!banner) return null;

  const dismiss = () => {
    const next = [...dismissed, banner.id].slice(-100);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    setDismissed(next);
  };
  const open = () => (window.electronAPI?.openExternal ? window.electronAPI.openExternal(banner.button_url) : window.open(banner.button_url, "_blank", "noopener"));

  return (
    <div className="oc-banner-enter px-6 pt-4" data-testid="news-banner-wrap">
      <BannerStrip banner={banner} onButton={open} onDismiss={dismiss} />
    </div>
  );
};
