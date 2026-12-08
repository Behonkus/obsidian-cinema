import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { STORE_NAME, getMember, saveMemberName } from "@/lib/videoStore";

// Draw the card on a canvas so it can be saved or printed
function drawCard(member) {
  const c = document.createElement('canvas');
  c.width = 1012; c.height = 638;
  const g = c.getContext('2d');
  g.fillStyle = '#0b2d8f'; g.beginPath(); g.roundRect(0, 0, 1012, 638, 40); g.fill();
  g.fillStyle = '#ffd100';
  g.beginPath(); g.moveTo(70, 70); g.lineTo(640, 70); g.lineTo(615, 110); g.lineTo(640, 150); g.lineTo(615, 190); g.lineTo(70, 190); g.lineTo(90, 130); g.closePath(); g.fill();
  g.fillStyle = '#061a5c'; g.font = 'italic 900 78px "Archivo Black", Arial Black, sans-serif'; g.fillText(STORE_NAME, 105, 160);
  g.fillStyle = '#ffd100'; g.font = 'bold 30px Arial, sans-serif'; g.fillText('MEMBERSHIP CARD', 70, 250);
  g.fillStyle = '#ffffff'; g.font = 'bold 54px "Courier New", monospace'; g.fillText(member.number, 70, 400);
  g.font = 'bold 44px Arial, sans-serif'; g.fillText((member.name || 'MOVIE LOVER').toUpperCase().slice(0, 26), 70, 480);
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = '26px Arial, sans-serif'; g.fillText('MEMBER SINCE ' + member.since + '  ·  PRO MEMBER  ·  BE KIND, PLEASE REWIND', 70, 560);
  g.fillStyle = '#d9c9a3'; g.fillRect(780, 300, 160, 120);
  g.fillStyle = '#a8946a'; for (let i = 0; i < 5; i++) g.fillRect(790, 312 + i * 22, 140, 6);
  return c;
}

export const MembershipCard = ({ onClose }) => {
  const [member, setMember] = useState(getMember);
  const ref = useRef(null);
  const setName = (e) => { const name = e.target.value.slice(0, 26); saveMemberName(name); setMember((m) => ({ ...m, name })); };
  const save = () => {
    const a = document.createElement('a');
    a.href = drawCard(member).toDataURL('image/png');
    a.download = 'Retro-Video-Membership-Card.png';
    a.click();
  };
  return (
    <motion.div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="store-member-card">
      <div className="relative flex flex-col items-center gap-6">
        <button type="button" onClick={onClose} className="absolute -top-2 -right-10 p-2 rounded-full hover:bg-white/10" data-testid="store-member-close"><X className="w-5 h-5" /></button>
        <p className="rv-logo text-3xl">MEMBER SERVICES</p>
        <motion.div ref={ref} initial={{ rotateY: -40, y: 30 }} animate={{ rotateY: 0, y: 0 }} transition={{ type: 'spring', stiffness: 120 }}
          className="w-[460px] aspect-[1.586] rounded-2xl bg-[var(--rv-blue)] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.6)] border border-white/20 relative overflow-hidden" data-testid="store-member-card-face">
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.18),transparent_35%)]" />
          <span className="rv-ticket rv-logo inline-block text-2xl px-5 py-1.5"><span>{STORE_NAME}</span></span>
          <p className="rv-logo text-[var(--rv-yellow)] text-xs tracking-[0.25em] mt-3">MEMBERSHIP CARD</p>
          <p className="rv-mono text-3xl mt-6 tracking-wider" data-testid="store-member-number">{member.number}</p>
          <p className="rv-logo text-xl mt-1 truncate" data-testid="store-member-name">{member.name || 'MOVIE LOVER'}</p>
          <p className="text-[10px] text-white/60 mt-2">MEMBER SINCE {member.since} · PRO MEMBER · BE KIND, PLEASE REWIND</p>
          <div className="absolute right-6 top-24 w-16 h-12 rounded bg-[#d9c9a3] shadow-inner" />
        </motion.div>
        <div className="flex gap-2 w-[460px]">
          <Input value={member.name} onChange={setName} placeholder="Name on the card" className="bg-white/10 border-white/20" data-testid="store-member-name-input" />
          <button type="button" onClick={save} className="rv-logo shrink-0 h-10 px-4 rounded-md bg-[var(--rv-yellow)] text-[var(--rv-blue-deep)] flex items-center gap-2" data-testid="store-member-save-btn"><Download className="w-4 h-4" />SAVE CARD</button>
        </div>
        <p className="text-xs text-white/50">Saves a picture of your card you can print. Kept on this computer only.</p>
      </div>
    </motion.div>
  );
};
