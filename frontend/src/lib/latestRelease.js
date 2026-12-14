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

export const formatSize = (bytes) => (bytes ? `${Math.round(bytes / 1048576)} MB` : "");

// "Download v1.7.10 (115 MB)" or the plain label while loading
export const downloadLabel = (rel, base = "Download") => (rel ? `${base} v${rel.version}${rel.size_bytes ? ` (${formatSize(rel.size_bytes)})` : ""}` : base);
