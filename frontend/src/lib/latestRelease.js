import { useEffect, useState } from "react";
import axios from "axios";

let pending = null;
const load = () => {
  if (!pending) pending = axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/latest-version`).then((r) => r.data).catch(() => { pending = null; return null; });
  return pending;
};

// Newest published desktop release: version, download file name, size and SHA-256
export function useLatestRelease() {
  const [rel, setRel] = useState(null);
  useEffect(() => { let on = true; load().then((d) => on && d && d.version && setRel(d)); return () => { on = false; }; }, []);
  return rel;
}

export const isAtLeast = (v, min) => {
  const a = String(v).split(".").map(Number), b = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i];
  return true;
};

// True once the public release is at least `min` (or with ?showcase=1 to preview release-day content)
export function useReleased(min) {
  const rel = useLatestRelease();
  const preview = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("showcase") === "1";
  return preview || !!(rel && isAtLeast(rel.version, min));
}

export const formatSize = (bytes) => (bytes ? `${Math.round(bytes / 1048576)} MB` : "");

// "Download v1.7.10 (115 MB)" or the plain label while loading
export const downloadLabel = (rel, base = "Download") => (rel ? `${base} v${rel.version}${rel.size_bytes ? ` (${formatSize(rel.size_bytes)})` : ""}` : base);
