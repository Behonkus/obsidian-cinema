import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Megaphone } from "lucide-react";
import { toast } from "sonner";
import "@/components/store/store.css";
import { readLibrary } from "@/lib/libraryStore";
import { normalizeLibraryGenres } from "@/lib/tmdbMatcher";
import { forgottenTitles, buildAisles, newReleases, staffPicks, paAnnouncement, playTitle, isStorePro, SOUND_KEY, MODE_NAME, setThrowback } from "@/lib/videoStore";
import { ReturnSlot } from "@/components/store/ReturnSlot";
import { PreviouslyViewedBin } from "@/components/store/PreviouslyViewedBin";
import { MembershipCard } from "@/components/store/MembershipCard";
import { StoreLogo } from "@/components/store/StoreLogo";
import { StoreFront } from "@/components/store/StoreFront";
import { StoreMap } from "@/components/store/StoreMap";
import { Aisle } from "@/components/store/Aisle";
import { NewReleasesWall, StaffPicks } from "@/components/store/StoreWalls";
import { BoxViewer } from "@/components/store/BoxViewer";
import { Checkout } from "@/components/store/Checkout";
import { useStoreAmbience, playTone, CHIME, BEEP, BUZZ, SPOOK } from "@/components/store/useStoreAmbience";
import { Lights } from "@/components/store/Lights";
import { Roaches } from "@/components/store/Roaches";

export default function VideoStorePage() {
  const navigate = useNavigate();
  const movies = useMemo(() => normalizeLibraryGenres(readLibrary()), []);
  const aisles = useMemo(() => buildAisles(movies), [movies]);
  const fresh = useMemo(() => newReleases(movies), [movies]);
  const newIds = useMemo(() => new Set(fresh.map((m) => m.id)), [fresh]);
  const picks = useMemo(() => staffPicks(movies), [movies]);
  const bin = useMemo(() => forgottenTitles(movies), [movies]);
  const pro = isStorePro();
  const [view, setView] = useState('front');
  const [pulled, setPulled] = useState(null);
  const [renting, setRenting] = useState(null);
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) !== 'off');
  const [pa, setPa] = useState(null);
  const [overlay, setOverlay] = useState(null);
  const standee = useMemo(() => movies.length ? movies[Math.floor(Math.random() * movies.length)] : null, [movies]);
  useEffect(() => { setThrowback(true); }, []);
  const backToNormal = () => { setThrowback(false); navigate('/'); };
  const inside = view !== 'front';
  const audio = useStoreAmbience(inside && sound);

  useEffect(() => {
    if (!inside) return undefined;
    let n = Math.floor(Math.random() * 8);
    const t = setInterval(() => { n++; setPa(paAnnouncement(movies, n)); playTone(audio, CHIME); setTimeout(() => setPa(null), 9000); }, 45000);
    return () => clearInterval(t);
  }, [inside, movies, audio]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { if (overlay) setOverlay(null); else if (renting) setRenting(null); else if (pulled) setPulled(null); else if (inside) setView('map'); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [renting, pulled, inside, overlay]);

  const toggleSound = () => { const next = !sound; setSound(next); localStorage.setItem(SOUND_KEY, next ? 'on' : 'off'); };
  const aisle = typeof view === 'number' ? aisles[view] : null;
  const rent = (m) => { setPulled(null); setRenting(m); playTone(audio, BEEP); };
  const play = (m) => {
    if (playTitle(m)) toast.success('Now playing "' + m.title + '" from your library. Be kind, please rewind.');
    else toast.error('Could not find the file for this title');
    setRenting(null);
  };
  const surprise = () => {
    if (!movies.length) { toast.info('Gail looks at the empty shelves and shrugs. Add some titles to your library first.'); return; }
    setRenting(movies[Math.floor(Math.random() * movies.length)]);
  };

  return (
    <div className="rv-root" data-testid="video-store">
      <Roaches />
      <Lights horror={!!aisle && aisle.horror} onBuzz={() => playTone(audio, BUZZ, 'sawtooth', 0.03)} />
      <div className="rv-hum" />
      <div className="absolute top-3 left-4 right-4 z-30 flex items-center justify-between">
        <button type="button" onClick={() => inside && setView('map')} data-testid="store-header-logo"><StoreLogo size="md" className="!text-base" /></button>
        <div className="flex gap-2">
          {inside && <button type="button" onClick={toggleSound} className="h-9 px-3 rounded-full bg-black/40 hover:bg-black/60 flex items-center gap-1.5 text-xs transition-colors" data-testid="store-sound-toggle">{sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}{sound ? 'Store sounds on' : 'Muted'}</button>}
          <button type="button" onClick={backToNormal} className="h-9 pl-3 pr-1.5 rounded-full bg-black/40 hover:bg-black/60 flex items-center gap-2 text-xs transition-colors" title="Back to the normal library" data-testid="store-leave-btn">
            {MODE_NAME}<span className="w-9 h-5 rounded-full bg-[var(--rv-yellow)] relative"><span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-[var(--rv-blue-deep)]" /></span>
          </button>
        </div>
      </div>
      <div className="relative z-10 h-full">
        {view === 'front' && <StoreFront pro={pro} total={movies.length} peek={fresh.length ? fresh : movies} standee={standee} onEnter={() => setView('map')} onUpgrade={() => navigate('/activate')} />}
        {view === 'map' && <StoreMap aisles={aisles} onAisle={(a) => setView(aisles.indexOf(a))} onNew={() => setView('new')} onBin={() => setView('bin')} binCount={bin.length} onStaff={() => setView('staff')} onCounter={surprise} onReturn={() => setOverlay('return')} onMember={() => setOverlay('member')} joke={paAnnouncement(movies, 1)} />}
        {view === 'new' && <NewReleasesWall items={fresh} newIds={newIds} onPull={setPulled} onMap={() => setView('map')} audio={audio} />}
        {view === 'bin' && <PreviouslyViewedBin items={bin} newIds={newIds} onPull={setPulled} onMap={() => setView('map')} />}
        {view === 'staff' && <StaffPicks picks={picks} newIds={newIds} onPull={setPulled} onMap={() => setView('map')} />}
        {aisle && <Aisle key={aisle.id} aisle={aisle} newIds={newIds} onPull={setPulled} onSpook={() => playTone(audio, SPOOK, 'triangle', 0.08)} onMap={() => setView('map')}
          onPrev={() => setView((view - 1 + aisles.length) % aisles.length)} onNext={() => setView((view + 1) % aisles.length)} />}
      </div>
      <AnimatePresence>
        {pulled && <BoxViewer key="viewer" movie={pulled} newIds={newIds} onRent={rent} onClose={() => setPulled(null)} />}
        {overlay === 'return' && <ReturnSlot key="return" movies={movies} onClose={() => setOverlay(null)} />}
        {overlay === 'member' && <MembershipCard key="member" onClose={() => setOverlay(null)} />}
        {renting && <Checkout key="checkout" movie={renting} newIds={newIds} onPlay={play} onBack={() => setRenting(null)} />}
      </AnimatePresence>
      {pa && (
        <div className="rv-pa absolute bottom-6 left-1/2 z-50 max-w-xl w-[90%] rounded-lg bg-black/80 border border-[var(--rv-yellow)]/60 px-4 py-3 flex items-start gap-3 shadow-2xl" data-testid="store-pa">
          <Megaphone className="w-5 h-5 text-[var(--rv-yellow)] shrink-0 mt-0.5" />
          <p className="text-sm">{pa}</p>
        </div>
      )}
    </div>
  );
}
