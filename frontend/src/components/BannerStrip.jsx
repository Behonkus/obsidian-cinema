import { Megaphone, PartyPopper, Rocket, AlertTriangle, X, ArrowRight, Clock } from "lucide-react";
import { useCountdown } from "@/hooks/useCountdown";
import { tr } from "@/lib/i18n";

export const BANNER_TONES = {
  announce: { label: tr("Announcement"), icon: Megaphone, rgb: "225 29 72", rgb2: "244 114 182" },
  celebrate: { label: tr("Celebration"), icon: PartyPopper, rgb: "245 158 11", rgb2: "236 72 153" },
  update: { label: tr("New version"), icon: Rocket, rgb: "20 184 166", rgb2: "56 189 248" },
  warning: { label: tr("Heads up"), icon: AlertTriangle, rgb: "234 179 8", rgb2: "249 115 22" },
};

// Visual strip shared by the app and the Admin preview
export const BannerStrip = ({ banner, onButton, onDismiss, testId = "news-banner" }) => {
  const tone = BANNER_TONES[banner.tone] || BANNER_TONES.announce;
  const Icon = tone.icon;
  const left = useCountdown(banner.offer_ends_at);
  if (left === "") return null;
  return (
    <div className="oc-banner relative overflow-hidden rounded-xl border backdrop-blur-xl"
      style={{ '--b1': tone.rgb, '--b2': tone.rgb2 }} data-testid={testId} data-tone={banner.tone}>
      <div className="oc-banner-shine" aria-hidden="true" />
      <div className="relative flex items-center gap-3 px-4 py-2.5">
        <span className="oc-banner-icon shrink-0 w-8 h-8 rounded-lg flex items-center justify-center">
          <Icon className="w-4 h-4 text-white" />
        </span>
        <p className="flex-1 min-w-0 text-sm leading-snug">
          <span className="font-semibold text-white" data-testid={`${testId}-title`}>{banner.title}</span>
          {banner.message && <span className="text-white/70" data-testid={`${testId}-message`}> — {banner.message}</span>}
        </p>
        {left && (
          <span className="oc-banner-countdown shrink-0 flex items-center gap-1 h-7 px-2.5 rounded-full bg-black/30 border border-white/15 text-[11px] font-semibold text-white tabular-nums" data-testid={`${testId}-countdown`}>
            <Clock className="w-3 h-3" /> {tr("Ends in")} {left}
          </span>
        )}
        {banner.button_label && banner.button_url && (
          <button type="button" onClick={onButton}
            className="oc-banner-btn shrink-0 flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold text-white"
            data-testid={`${testId}-button`}>
            {banner.button_label} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
        {banner.dismissible !== false && onDismiss && (
          <button type="button" onClick={onDismiss} aria-label={tr("Dismiss")}
            className="shrink-0 p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors" data-testid={`${testId}-dismiss`}>
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
