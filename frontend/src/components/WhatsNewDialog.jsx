import { useEffect, useState } from "react";
import { PartyPopper } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { ReleaseHighlights } from "./ReleaseHighlights";
import { WhatsNewSpotlight } from "./WhatsNewSpotlight";
import { compareVersions, fetchChangelog, releasesBetween, SEEN_KEY, WHATS_NEW_DONE_EVENT } from "@/lib/changelog";
import { WhatsNewTour } from "./WhatsNewTour";
import { TOUR_SLIDES, OPEN_TOUR_EVENT, latestTourVersion } from "@/lib/tourSlides";
import { openUserGuide } from "@/lib/userGuide";
import packageJson from "../../package.json";
import { tr } from "@/lib/i18n";

const CURRENT = packageJson.version;
// Captured at load, before the EULA screen overwrites its key with the new version
const PREVIOUS = localStorage.getItem(SEEN_KEY) || localStorage.getItem("obsidian_cinema_eula_accepted");
const TOUR_VERSION = latestTourVersion(CURRENT);

export default function WhatsNewDialog() {
  const [open, setOpen] = useState(false);
  const [releases, setReleases] = useState([]);
  const [tourOpen, setTourOpen] = useState(false);
  const slides = TOUR_SLIDES[TOUR_VERSION];

  useEffect(() => {
    const replay = () => slides && setTourOpen(true);
    window.addEventListener(OPEN_TOUR_EVENT, replay);
    return () => window.removeEventListener(OPEN_TOUR_EVENT, replay);
  }, [slides]);

  useEffect(() => {
    if (localStorage.getItem(SEEN_KEY) === CURRENT) return;
    if (!PREVIOUS || compareVersions(PREVIOUS, CURRENT) >= 0) { localStorage.setItem(SEEN_KEY, CURRENT); return; }
    if (slides && compareVersions(PREVIOUS, TOUR_VERSION) < 0) { setTourOpen(true); return; }
    fetchChangelog().then((all) => {
      const list = releasesBetween(all, PREVIOUS, CURRENT);
      setReleases(list.length ? list : [{ version: CURRENT, highlights: ["Bug fixes and improvements"] }]);
      setOpen(true);
    });
  }, []);

  const close = () => {
    localStorage.setItem(SEEN_KEY, CURRENT);
    setOpen(false);
    setTourOpen(false);
    window.dispatchEvent(new Event(WHATS_NEW_DONE_EVENT));
  };

  if (slides && (tourOpen || compareVersions(PREVIOUS || CURRENT, TOUR_VERSION) < 0)) return <WhatsNewTour open={tourOpen} version={TOUR_VERSION} slides={slides} onClose={close} onOpenGuide={() => openUserGuide()} />;

  const spotlight = releases.find(r => r.spotlight?.length)?.spotlight;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className={spotlight ? "sm:max-w-2xl max-h-[90vh] overflow-y-auto" : "sm:max-w-lg"} data-testid="whats-new-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="whats-new-title">
            <PartyPopper className="w-5 h-5 text-primary" /> {tr("What's new in v{v}", { v: CURRENT })}
          </DialogTitle>
          <DialogDescription>{tr("You've been updated. Here's what changed:")}</DialogDescription>
        </DialogHeader>
        {spotlight && <WhatsNewSpotlight items={spotlight} />}
        <ReleaseHighlights releases={releases} testId="whats-new-highlights" />
        <DialogFooter>
          <Button onClick={close} data-testid="whats-new-close-btn">{tr("Got it")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
