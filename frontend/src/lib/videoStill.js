// Grab a random still from a local video file and turn it into a poster
const toFileUrl = (p) => {
  if (/^(file|https?):/i.test(p)) return p;
  const norm = String(p).replace(/\\/g, '/');
  return 'file:///' + encodeURI(norm.replace(/^\/+/, '')).replace(/#/g, '%23').replace(/\?/g, '%3F');
};

const brightness = (g, w, h) => {
  const d = g.getImageData(0, 0, w, h).data;
  let sum = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 97) { sum += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; n++; }
  return n ? sum / n : 0;
};

function grabOnce(filePath, at) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto';
    let settled = false;
    const done = (fn, val) => { if (settled) return; settled = true; clearTimeout(timer); v.onerror = null; fn(val); v.removeAttribute('src'); v.load(); };
    const timer = setTimeout(() => done(reject, new Error('timeout')), 15000);
    v.onerror = () => done(reject, new Error('unsupported'));
    v.onloadedmetadata = () => {
      if (!v.duration || !isFinite(v.duration) || !v.videoWidth) { done(reject, new Error('unsupported')); return; }
      v.currentTime = Math.max(1, v.duration * at);
    };
    v.onseeked = () => {
      try {
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(v, 0, 0, c.width, c.height);
        done(resolve, { canvas: c, light: brightness(g, c.width, c.height) });
      } catch (e) { done(reject, e); }
    };
    v.src = toFileUrl(filePath);
  });
}

// Random moment between 10% and 85% of the film; skips frames that are nearly black or white
export async function grabStill(filePath) {
  let best = null;
  for (let i = 0; i < 4; i++) {
    const shot = await grabOnce(filePath, 0.1 + Math.random() * 0.75);
    if (shot.light > 28 && shot.light < 225) return shot.canvas;
    if (!best || Math.abs(shot.light - 110) < Math.abs(best.light - 110)) best = shot;
  }
  return best.canvas;
}

const wrap = (g, text, max) => {
  const lines = [];
  String(text || 'Untitled').split(/\s+/).forEach((w) => {
    const last = lines[lines.length - 1];
    if (last && g.measureText(last + ' ' + w).width < max) lines[lines.length - 1] = last + ' ' + w; else lines.push(w);
  });
  return lines.slice(0, 4);
};

// Full-bleed crop of the still with a cinematic grade, vignette and title block
export function makeStillPoster(still, title, year, tagline) {
  const c = document.createElement('canvas');
  c.width = 500; c.height = 750;
  const g = c.getContext('2d');
  const scale = Math.max(500 / still.width, 750 / still.height) * 1.06;
  const w = still.width * scale, h = still.height * scale;
  g.filter = 'contrast(1.12) saturate(1.18) brightness(0.95)';
  g.drawImage(still, (500 - w) / 2, (750 - h) / 2, w, h);
  g.filter = 'none';
  const vig = g.createRadialGradient(250, 330, 120, 250, 375, 520);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = vig; g.fillRect(0, 0, 500, 750);
  const fade = g.createLinearGradient(0, 380, 0, 750);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,0.92)');
  g.fillStyle = fade; g.fillRect(0, 380, 500, 370);
  g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12;
  g.font = 'bold 50px "Arial Black", Arial, sans-serif'; g.fillStyle = '#fff';
  const lines = wrap(g, String(title || 'Untitled').toUpperCase(), 430);
  const tag = String(tagline || '').trim().slice(0, 40);
  let y = 690 - (tag ? 34 : 0) - (lines.length - 1) * 54;
  lines.forEach((l, i) => g.fillText(l, 250, y + i * 54, 450));
  y += (lines.length - 1) * 54;
  if (tag) { g.font = 'italic 22px Georgia, serif'; g.fillStyle = 'rgba(255,240,210,0.92)'; g.fillText(tag, 250, y + 36, 420); }
  if (year) { g.font = '600 20px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText(String(year), 250, 690 - (tag ? 34 : 0) - (lines.length - 1) * 54 - 58); }
  g.shadowBlur = 0; g.font = '13px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillText('MY COLLECTION', 250, 734);
  return c.toDataURL('image/jpeg', 0.88);
}
