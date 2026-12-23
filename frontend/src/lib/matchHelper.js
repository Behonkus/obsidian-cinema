// Match Helper: explains why a title found no match and digs harder for possible matches
import { parseFilename, punctuationVariants, scoreCandidate, tmdbGet, MATCH_THRESHOLD } from "@/lib/tmdbMatcher";
import { tr } from "@/lib/i18n";

const TMDB_IMG = 'https://image.tmdb.org/t/p/w342';
const EPISODE = /\bS\d{1,2}[\s._-]?E\d{1,3}\b|\b\d{1,2}x\d{2}\b/i;
const PART = /\b(cd|disc|disk|part|pt)[\s._-]?\d\b/i;
const GENERIC_FOLDERS = new Set(['movies', 'movie', 'films', 'film', 'video', 'videos', 'tv', 'tv shows', 'shows', 'series', 'downloads', 'download', 'media', 'documentaries', 'docs', 'animation', 'animations', 'kids', 'new', 'misc', 'other', 'season', 'extras']);
const ROMAN = { 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI' };

export const isUnmatched = (m) => !m.tmdb_id && !m.custom_entry;

const fileName = (m) => m.file_name || (m.parts && m.parts[0] && m.parts[0].file_name) || m.title || '';
const filePath = (m) => m.file_path || (m.parts && m.parts[0] && m.parts[0].file_path) || '';

export function folderTitle(m) {
  const parts = String(filePath(m)).split(/[\\/]/).filter(Boolean);
  const dir = parts.length > 1 ? parts[parts.length - 2] : '';
  if (!dir || /^[a-z]:$/i.test(dir) || /^season\s*\d+/i.test(dir)) return null;
  const parsed = parseFilename(dir + '.mkv');
  const t = parsed.title.replace(EPISODE, '').trim();
  if (t.length < 3 || GENERIC_FOLDERS.has(t.toLowerCase())) return null;
  return { title: t, year: parsed.year };
}

// Plain-language reasons a title may have no match, with a tip for each
export function noMatchReasons(m) {
  const raw = fileName(m);
  const parsed = parseFilename(raw);
  const title = String(m.title || parsed.title || '');
  const out = [];
  if (EPISODE.test(raw)) out.push({ id: 'episode', text: 'Looks like a TV episode', tip: "Search the show's name and pick a Series result" });
  if (!m.year && !parsed.year && !(folderTitle(m) || {}).year) out.push({ id: 'year', text: 'No year in the file name', tip: 'Adding the year, e.g. "Title (1999)", makes matching far more accurate' });
  if (title.replace(/[^a-z]/gi, '').length <= 2) out.push({ id: 'short', text: 'Title is very short or only numbers', tip: 'Type the full film name in the search box' });
  if (title.split(/\s+/).length >= 7) out.push({ id: 'long', text: 'Long name that may include extra words', tip: 'Remove words that are not part of the title' });
  if (/[a-z][A-Z][a-z]/.test(title) && !/\s/.test(title)) out.push({ id: 'joined', text: 'Words run together', tip: 'Add spaces between the words' });
  if (/[^\x00-\x7F]/.test(title)) out.push({ id: 'foreign', text: 'Uses accents or non-English letters', tip: 'Try the English title, or the original title without accents' });
  if (PART.test(raw)) out.push({ id: 'part', text: 'Looks like one part of a multi-part film', tip: 'Search just the film name, then combine the parts' });
  if (/www\.|\.com\b|\.org\b/i.test(raw)) out.push({ id: 'site', text: 'File name contains a website name', tip: 'Remove the website name from the search' });
  if (!out.length) out.push({ id: 'unknown', text: 'Not found under this name', tip: 'It may be a home video, a rare film or listed under another title. Try another spelling, or make it a custom entry' });
  return out;
}

const splitCamel = (t) => t.replace(/([a-z])([A-Z])/g, '$1 $2');
const romanSwap = (t) => {
  const m = t.match(/\s(\d)$/);
  if (m && ROMAN[m[1]]) return t.replace(/\s\d$/, ' ' + ROMAN[m[1]]);
  const r = Object.entries(ROMAN).find(([, v]) => new RegExp('\\s' + v + '$', 'i').test(t));
  return r ? t.replace(new RegExp('\\s' + r[1] + '$', 'i'), ' ' + r[0]) : null;
};

// Every reasonable way to search for this title, best guesses first
export function searchQueries(m) {
  const parsed = parseFilename(fileName(m));
  const clean = (t) => String(t || '').replace(EPISODE, ' ').replace(PART, ' ').replace(/\s+/g, ' ').replace(/[-–:\s]+$/, '').trim();
  const bases = [clean(m.title), clean(parsed.title)];
  const folder = folderTitle(m);
  if (folder) bases.push(clean(folder.title));
  const out = [];
  bases.filter(Boolean).forEach((b) => {
    out.push(b, splitCamel(b));
    out.push(...punctuationVariants(b));
    const sub = b.split(/\s+[-–:]\s+|:\s*/)[0];
    if (sub && sub !== b) out.push(sub);
    const swapped = romanSwap(b);
    if (swapped) out.push(swapped);
    if (/^(the|a|an)\s/i.test(b)) out.push(b.replace(/^(the|a|an)\s+/i, ''));
    const words = b.split(/\s+/);
    for (let n = words.length - 1; n >= Math.max(1, words.length - 3); n--) if (words.slice(0, n).join(' ').length > 2) out.push(words.slice(0, n).join(' '));
  });
  const seen = new Set();
  return out.map((s) => s.trim()).filter((s) => s.length > 1 && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase())).slice(0, 10);
}

export const guessYear = (m) => m.year || parseFilename(fileName(m)).year || (folderTitle(m) || {}).year || null;

const toResult = (r, type, score) => ({
  id: r.id,
  media_type: type,
  name: type === 'tv' ? r.name : r.title,
  title: type === 'tv' ? r.name + ' (Series)' : r.title,
  year: (r.release_date || r.first_air_date || '').substring(0, 4),
  poster: r.poster_path ? TMDB_IMG + r.poster_path : null,
  overview: r.overview,
  rating: r.vote_average,
  score,
});

// Pick list of likely matches (movies and series), best first
export async function findCandidates(m, apiKey, custom) {
  const queries = custom && custom.query ? [custom.query, ...punctuationVariants(custom.query)] : searchQueries(m);
  const year = custom ? custom.year || null : guessYear(m);
  const scoreQuery = { titles: queries.slice(0, 4), year };
  const found = new Map();
  const add = (results, type) => (results || []).slice(0, 8).forEach((r) => {
    const key = type + r.id;
    if (!found.has(key)) found.set(key, toResult(r, type, scoreCandidate(r, scoreQuery)));
  });
  for (const q of queries) {
    const calls = [tmdbGet('/search/movie', apiKey, { query: q, include_adult: 'false' }), tmdbGet('/search/tv', apiKey, { query: q, include_adult: 'false' })];
    if (year) calls.push(tmdbGet('/search/movie', apiKey, { query: q, primary_release_year: year, include_adult: 'false' }));
    const [mv, tv, my] = await Promise.all(calls);
    add(my && my.results, 'movie');
    add(mv && mv.results, 'movie');
    add(tv && tv.results, 'tv');
    if (found.size >= 24) break;
  }
  return [...found.values()].sort((a, b) => b.score - a.score).slice(0, 12);
}

export const scoreLabel = (s) => (s >= 0.85 ? 'Very likely' : s >= MATCH_THRESHOLD ? 'Possible' : 'Long shot');

export const POSTER_STYLES = [
  { id: 'classic', label: tr("Classic") },
  { id: 'neon', label: tr("Neon") },
  { id: 'minimal', label: tr("Minimal") },
  { id: 'retro', label: tr("Retro") },
  { id: 'noir', label: tr("Noir") },
  { id: 'pulp', label: tr("Pulp") },
  { id: 'swiss', label: tr("Bold blocks") },
  { id: 'filmstrip', label: tr("Film strip") },
  { id: 'marquee', label: tr("Marquee") },
];

const wrapLines = (g, text, max) => {
  const lines = [];
  String(text || 'Untitled').split(/\s+/).forEach((w) => {
    const last = lines[lines.length - 1];
    if (last && g.measureText(last + ' ' + w).width < max) lines[lines.length - 1] = last + ' ' + w; else lines.push(w);
  });
  return lines.slice(0, 6);
};

// Shrink the title font until it fits in maxLines lines; returns the lines and the line step
const fitTitle = (g, text, width, font, size, maxLines, step = 1.12) => {
  let lines;
  for (let px = size; px >= 26; px -= 4) {
    g.font = font(px);
    lines = wrapLines(g, text, width);
    if (lines.length <= maxLines) return { lines, lh: Math.round(px * step) };
  }
  return { lines: lines.slice(0, maxLines), lh: Math.round(26 * step) };
};

const DRAW = {
  classic(g, title, year, h) {
    const bg = g.createLinearGradient(0, 0, 500, 750);
    bg.addColorStop(0, `hsl(${h},45%,22%)`); bg.addColorStop(1, `hsl(${(h + 40) % 360},55%,8%)`);
    g.fillStyle = bg; g.fillRect(0, 0, 500, 750);
    g.strokeStyle = `hsla(${h},70%,70%,0.35)`; g.lineWidth = 2; g.strokeRect(24, 24, 452, 702);
    g.fillStyle = `hsla(${h},80%,75%,0.9)`; g.fillRect(60, 300, 60, 4);
    g.fillStyle = '#f5f1e8'; g.font = 'bold 50px Georgia, serif';
    const cl = wrapLines(g, String(title || 'Untitled').toUpperCase(), 380);
    cl.forEach((l, i) => g.fillText(l, 60, 330 + i * 60, 390));
    if (year) { g.font = '28px Georgia, serif'; g.fillStyle = `hsla(${h},60%,80%,0.85)`; g.fillText(String(year), 60, 250); }
    g.font = '16px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillText(tr("MY COLLECTION"), 60, 680);
    return 330 + cl.length * 60;
  },
  neon(g, title, year, h) {
    g.fillStyle = '#07060b'; g.fillRect(0, 0, 500, 750);
    const glow = g.createRadialGradient(250, 360, 20, 250, 360, 420);
    glow.addColorStop(0, `hsla(${h},90%,45%,0.35)`); glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 500, 750);
    const c1 = `hsl(${h},100%,65%)`, c2 = `hsl(${(h + 150) % 360},100%,65%)`;
    g.shadowColor = c2; g.shadowBlur = 18; g.strokeStyle = c2; g.lineWidth = 4; g.strokeRect(36, 36, 428, 678);
    g.textAlign = 'center'; g.font = 'bold 54px "Arial Black", Arial, sans-serif';
    const lines = wrapLines(g, String(title || 'Untitled').toUpperCase(), 380);
    const top = 375 - (lines.length * 62) / 2;
    g.shadowColor = c1; g.shadowBlur = 28; g.fillStyle = '#fff';
    lines.forEach((l, i) => g.fillText(l, 250, top + i * 62, 400));
    g.shadowBlur = 14; g.fillStyle = c1; g.font = '600 26px Arial, sans-serif';
    if (year) g.fillText(String(year), 250, top - 56);
    g.shadowBlur = 0; g.font = '15px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillText(tr("MY COLLECTION"), 250, 670);
    return top + lines.length * 62;
  },
  minimal(g, title, year, h) {
    g.fillStyle = `hsl(${h},18%,92%)`; g.fillRect(0, 0, 500, 750);
    g.fillStyle = `hsl(${h},55%,45%)`; g.beginPath(); g.arc(380, 190, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#16151a'; g.font = '300 44px "Helvetica Neue", Arial, sans-serif';
    const ml = wrapLines(g, title, 380);
    ml.forEach((l, i) => g.fillText(l, 56, 470 + i * 52, 390));
    g.fillStyle = 'rgba(22,21,26,0.25)'; g.fillRect(56, 445, 380, 1);
    g.fillStyle = 'rgba(22,21,26,0.6)'; g.font = '18px "Helvetica Neue", Arial, sans-serif';
    if (year) g.fillText(String(year), 56, 410);
    g.fillText(tr("My collection"), 56, 690);
    return 470 + ml.length * 52;
  },
  retro(g, title, year, h) {
    const sky = g.createLinearGradient(0, 0, 0, 750);
    sky.addColorStop(0, `hsl(${(h + 20) % 360},70%,18%)`); sky.addColorStop(0.55, `hsl(${(h + 330) % 360},75%,45%)`); sky.addColorStop(1, `hsl(${(h + 40) % 360},85%,60%)`);
    g.fillStyle = sky; g.fillRect(0, 0, 500, 750);
    g.save(); g.beginPath(); g.arc(250, 470, 150, Math.PI, 0); g.clip();
    const sun = g.createLinearGradient(0, 320, 0, 470); sun.addColorStop(0, '#ffe27a'); sun.addColorStop(1, '#ff5f8a');
    g.fillStyle = sun; g.fillRect(100, 320, 300, 150);
    g.fillStyle = `hsl(${(h + 330) % 360},75%,40%)`; for (let y = 400; y < 470; y += 16) g.fillRect(100, y, 300, (y - 395) / 8);
    g.restore();
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 470, 500, 280);
    g.textAlign = 'center'; g.fillStyle = '#fff6e0';
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowOffsetY = 4; g.shadowBlur = 0;
    const { lines, lh } = fitTitle(g, String(title || 'Untitled').toUpperCase(), 400, (px) => `italic bold ${px}px Georgia, serif`, 52, 3);
    lines.forEach((l, i) => g.fillText(l, 250, 520 + i * lh, 420));
    g.shadowOffsetY = 0; g.font = 'bold 24px Arial, sans-serif'; g.fillStyle = '#ffe27a';
    if (year) g.fillText(String(year), 250, 140);
    g.font = '14px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillText(tr("MY COLLECTION"), 250, 715);
  },  noir(g, title, year, h) {
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, 500, 750);
    const spot = g.createRadialGradient(330, 220, 10, 300, 260, 460);
    spot.addColorStop(0, 'rgba(235,230,220,0.55)'); spot.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = spot; g.fillRect(0, 0, 500, 750);
    g.save(); g.translate(250, 300); g.rotate(-0.35); g.fillStyle = 'rgba(0,0,0,0.55)';
    for (let i = -8; i < 9; i++) g.fillRect(-500, i * 46, 1000, 22);
    g.restore();
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`; g.fillRect(Math.random() * 500, Math.random() * 750, 1, 1); }
    const { lines, lh } = fitTitle(g, String(title || 'Untitled').toUpperCase(), 400, (px) => `bold ${px}px "Times New Roman", Georgia, serif`, 52, 3);
    // Title block sits higher for longer titles, leaving room for the tagline above "MY COLLECTION"
    const top = Math.min(500, 610 - lines.length * lh);
    g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(0, top - 30, 500, 780 - top);
    g.fillStyle = '#f2efe9'; g.font = `bold ${Math.round(lh / 1.12)}px "Times New Roman", Georgia, serif`;
    lines.forEach((l, i) => g.fillText(l, 44, top + i * lh, 410));
    g.fillStyle = `hsl(${(h % 30) + 350},75%,48%)`; g.fillRect(44, top + lines.length * lh + 6, 70, 4);
    if (year) { g.font = '600 22px Arial, sans-serif'; g.fillText(String(year), 44, top - 44); }
    g.font = '14px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillText(tr("MY COLLECTION"), 44, 712);
    return top + lines.length * lh + 14;
  },
  pulp(g, title, year, h) {
    g.fillStyle = `hsl(${40 + (h % 12)},55%,80%)`; g.fillRect(0, 0, 500, 750);
    for (let y = 0; y < 750; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < 500; x += 12) {
      g.fillStyle = `hsla(${h},70%,40%,${0.08 + (y / 750) * 0.25})`; g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill();
    }
    g.save(); g.translate(250, 200); g.rotate(-0.06);
    g.fillStyle = '#1b1b1b'; g.fillRect(-210, -30, 420, 60);
    g.fillStyle = `hsl(${40 + (h % 12)},70%,72%)`; g.textAlign = 'center'; g.font = 'bold 24px "Arial Black", Arial, sans-serif';
    g.fillText(tr("A THRILLING TALE"), 0, -14, 400);
    g.restore();
    g.save(); g.translate(250, 0); g.rotate(-0.06); g.textAlign = 'center';
    g.lineJoin = 'round';
    const { lines, lh } = fitTitle(g, String(title || 'Untitled').toUpperCase(), 400, (px) => `italic 900 ${px}px "Arial Black", Impact, sans-serif`, 60, 4);
    lines.forEach((l, i) => { g.lineWidth = 10; g.strokeStyle = '#1b1b1b'; g.strokeText(l, 0, 290 + i * lh, 430); g.fillStyle = `hsl(${(h % 20) + 355},85%,50%)`; g.fillText(l, 0, 290 + i * lh, 430); });
    g.restore();
    g.textAlign = 'center'; g.fillStyle = '#1b1b1b';
    if (year) { g.font = 'bold 26px Georgia, serif'; g.fillText(String(year), 250, 640); }
    g.font = 'bold 14px Arial, sans-serif'; g.fillText(tr("MY COLLECTION"), 250, 705);
    return 290 + lines.length * lh;
  },
  swiss(g, title, year, h) {
    g.fillStyle = '#f3f0ea'; g.fillRect(0, 0, 500, 750);
    g.fillStyle = `hsl(${h},75%,50%)`; g.fillRect(0, 0, 500, 330);
    g.fillStyle = `hsl(${(h + 180) % 360},70%,45%)`; g.fillRect(330, 250, 170, 170);
    g.fillStyle = '#111'; g.fillRect(0, 330, 120, 18);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = 'bold 150px "Helvetica Neue", Arial, sans-serif';
    if (year) g.fillText(String(year).slice(-2), 30, 120);
    g.fillStyle = '#111';
    const { lines, lh } = fitTitle(g, title, 300, (px) => `bold ${px}px "Helvetica Neue", Arial, sans-serif`, 48, 3);
    lines.forEach((l, i) => g.fillText(l, 30, 440 + i * lh, 300));
    if (year) { g.font = '18px "Helvetica Neue", Arial, sans-serif'; g.fillText(String(year), 30, 400); }
    g.font = '14px "Helvetica Neue", Arial, sans-serif'; g.fillStyle = 'rgba(17,17,17,0.55)'; g.fillText(tr("My collection"), 30, 712);
    return 440 + lines.length * lh;
  },
  filmstrip(g, title, year, h) {
    g.fillStyle = '#101012'; g.fillRect(0, 0, 500, 750);
    const mid = g.createLinearGradient(70, 0, 430, 750);
    mid.addColorStop(0, `hsl(${h},40%,24%)`); mid.addColorStop(1, `hsl(${(h + 60) % 360},45%,12%)`);
    g.fillStyle = mid; g.fillRect(70, 0, 360, 750);
    g.fillStyle = '#e9e4da';
    for (let y = 14; y < 750; y += 38) { g.fillRect(22, y, 26, 20); g.fillRect(452, y, 26, 20); }
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2;
    [40, 280, 520].forEach((y) => g.strokeRect(90, y, 320, 190));
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 44px Georgia, serif';
    const lines = wrapLines(g, title, 300);
    const top = 375 - (lines.length * 52) / 2;
    lines.forEach((l, i) => g.fillText(l, 250, top + i * 52, 310));
    g.fillStyle = `hsla(${h},70%,75%,0.9)`; g.font = '600 22px Arial, sans-serif';
    if (year) g.fillText(String(year), 250, top - 40);
    g.font = '13px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillText(tr("MY COLLECTION"), 250, 712);
    return top + lines.length * 52;
  },
  marquee(g, title, year, h) {
    const wall = g.createLinearGradient(0, 0, 0, 750);
    wall.addColorStop(0, `hsl(${h},55%,16%)`); wall.addColorStop(1, '#070707');
    g.fillStyle = wall; g.fillRect(0, 0, 500, 750);
    g.fillStyle = `hsl(${h},65%,30%)`; g.fillRect(30, 150, 440, 420);
    g.fillStyle = '#f7f3e8'; g.fillRect(60, 190, 380, 340);
    for (let x = 42; x <= 458; x += 26) [162, 558].forEach((y) => { g.shadowColor = '#ffd46b'; g.shadowBlur = 12; g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); });
    for (let y = 188; y <= 532; y += 26) [42, 458].forEach((x) => { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); });
    g.shadowBlur = 0; g.textAlign = 'center';
    g.fillStyle = `hsl(${h},70%,35%)`; g.font = 'bold 20px Arial, sans-serif'; g.fillText(tr("NOW SHOWING"), 250, 210);
    g.fillStyle = '#151515'; g.font = 'bold 42px "Arial Narrow", Arial, sans-serif';
    const lines = wrapLines(g, String(title || 'Untitled').toUpperCase(), 340);
    const top = 360 - (lines.length * 48) / 2;
    lines.forEach((l, i) => g.fillText(l, 250, top + i * 48, 350));
    if (year) { g.fillStyle = `hsl(${h},70%,35%)`; g.font = 'bold 22px Arial, sans-serif'; g.fillText(String(year), 250, 485); }
    g.font = '14px Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillText(tr("MY COLLECTION"), 250, 690);
    return 600;
  },
};

// A stylish poster drawn from the title, for titles without artwork
const TAGLINE = {
  classic: (h) => ({ x: 60, y: 628, align: 'left', font: 'italic 24px Georgia, serif', color: `hsla(${h},60%,82%,0.9)` }),
  neon: (h) => ({ x: 250, y: 600, align: 'center', font: 'italic 600 24px Arial, sans-serif', color: `hsl(${(h + 150) % 360},100%,70%)`, glow: true }),
  minimal: () => ({ x: 56, y: 648, align: 'left', font: 'italic 20px "Helvetica Neue", Arial, sans-serif', color: 'rgba(22,21,26,0.7)' }),
  retro: () => ({ x: 250, y: 482, align: 'center', font: 'italic bold 22px Georgia, serif', color: '#ffe27a', fixed: true }),
  noir: () => ({ x: 44, y: 640, align: 'left', font: 'italic 22px "Times New Roman", Georgia, serif', color: 'rgba(242,239,233,0.85)' }),
  pulp: () => ({ x: 250, y: 600, align: 'center', font: 'italic bold 22px Georgia, serif', color: '#1b1b1b' }),
  swiss: () => ({ x: 30, y: 640, align: 'left', font: 'italic 20px "Helvetica Neue", Arial, sans-serif', color: 'rgba(17,17,17,0.75)' }),
  filmstrip: (h) => ({ x: 250, y: 600, align: 'center', font: 'italic 22px Georgia, serif', color: `hsla(${h},70%,80%,0.9)` }),
  marquee: () => ({ x: 250, y: 612, align: 'center', font: 'italic bold 22px Arial, sans-serif', color: '#ffe9a8', fixed: true }),
};

export function makeAutoPoster(title, year, shift = 0, style = 'classic', tagline = '') {
  const c = document.createElement('canvas');
  c.width = 500; c.height = 750;
  const g = c.getContext('2d');
  let h = 0;
  for (const ch of String(title || '')) h = (h * 31 + ch.charCodeAt(0)) % 360;
  h = (h + shift) % 360;
  g.textBaseline = 'top';
  const bottom = (DRAW[style] || DRAW.classic)(g, title, year, h);
  const tag = String(tagline || '').trim().slice(0, 40);
  if (tag) {
    const t = (TAGLINE[style] || TAGLINE.classic)(h);
    const y = t.fixed ? t.y : Math.min(Math.max(t.y, (bottom || 0) + 18), 650);
    g.save();
    g.shadowOffsetY = 0; g.shadowColor = t.color; g.shadowBlur = t.glow ? 14 : 0;
    g.textAlign = t.align; g.font = t.font; g.fillStyle = t.color;
    g.fillText(tag, t.x, y, 390);
    g.restore();
  }
  return c.toDataURL('image/jpeg', 0.85);
}

// Keep custom posters in the app's own folder so they survive file moves
export async function storePoster(id, src) {
  const api = window.electronAPI;
  if (api && api.savePoster) {
    const saved = await api.savePoster({ id, ...src }).catch(() => null);
    if (saved) return saved;
  }
  return src.dataUrl || (src.sourcePath ? 'file://' + src.sourcePath : null);
}
