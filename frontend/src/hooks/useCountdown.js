import { useEffect, useState } from "react";

// "2d 5h", "5h 12m", "12m" until endsAt; null when no end date, "" once ended
export function formatRemaining(ms) {
  if (ms <= 0) return "";
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), min = m % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${min}m`;
  return `${Math.max(min, 1)}m`;
}

export function useCountdown(endsAt) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!endsAt) return undefined;
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [endsAt]);
  return endsAt ? formatRemaining(new Date(endsAt).getTime() - now) : null;
}
