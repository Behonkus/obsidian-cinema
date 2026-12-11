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

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

function openVideo(filePath) {
  return withTimeout(new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto';
    v.onerror = () => reject(new Error('unsupported'));
    v.onloadedmetadata = () => (v.duration && isFinite(v.duration) && v.videoWidth ? resolve(v) : reject(new Error('unsupported')));
    v.src = toFileUrl(filePath);
  }), 15000);
}

const seekShot = (v, t) => withTimeout(new Promise((resolve, reject) => {
  v.onseeked = () => {
    try {
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(v, 0, 0, c.width, c.height);
      resolve({ canvas: c, light: brightness(g, c.width, c.height) });
    } catch (e) { reject(e); }
  };
  v.currentTime = t;
}), 15000);

const usable = (s) => s.light > 28 && s.light < 225;

// Six moments spread across 8%–88% of the film; nudges past nearly black or white frames
export async function grabStrip(filePath, count = 6, onFrame) {
  const v = await openVideo(filePath);
  const out = [];
  try {
    const span = 0.8 / count;
    for (let i = 0; i < count; i++) {
      let best = null;
      for (let a = 0; a < 3; a++) {
        const shot = await seekShot(v, Math.max(1, v.duration * (0.08 + span * (i + Math.random()))));
        if (!best || Math.abs(shot.light - 110) < Math.abs(best.light - 110)) best = shot;
        if (usable(shot)) break;
      }
      out.push(best.canvas);
      if (onFrame) onFrame(best.canvas, i);
    }
  } finally { v.removeAttribute('src'); v.load(); }
  return out;
}

export const stillThumb = (canvas) => {
  const c = document.createElement('canvas');
  c.width = 192; c.height = Math.round(192 * canvas.height / canvas.width);
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7);
};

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
