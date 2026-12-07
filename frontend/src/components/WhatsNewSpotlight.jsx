const ASSET_BASE = process.env.REACT_APP_BACKEND_URL;

// Big picture cards for the headline features of a release
export const WhatsNewSpotlight = ({ items }) => (
  <div className="grid gap-3 sm:grid-cols-2" data-testid="whats-new-spotlight">
    {items.map((it, i) => (
      <div key={it.title} className="oc-spot rounded-xl overflow-hidden border border-border bg-secondary/30" style={{ animationDelay: `${i * 120}ms` }} data-testid={`whats-new-spotlight-${i}`}>
        <div className="aspect-[16/9] overflow-hidden bg-black">
          <img src={ASSET_BASE + it.image} alt={it.title} className="w-full h-full object-cover object-top" />
        </div>
        <div className="p-3">
          <p className="text-sm font-semibold">{it.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{it.text}</p>
        </div>
      </div>
    ))}
  </div>
);
