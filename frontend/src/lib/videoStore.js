// Rewind Video: data and jokes for the video store mode
import { partsOf } from "@/lib/multiPart";

export const STORE_NAME = "REWIND VIDEO";
const FAVORITES_KEY = 'obsidian_cinema_favorites';
const ACTIVITY_KEY = 'obsidian_cinema_activity';
export const SOUND_KEY = 'obsidian_cinema_store_sound';

const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const pick = (arr, seed) => arr[hash(seed) % arr.length];
const genreName = (g) => (typeof g === 'object' && g ? g.name : g);
const byTitle = (a, b) => String(a.title || '').localeCompare(String(b.title || ''), undefined, { numeric: true, sensitivity: 'base' });

export const isStorePro = () => localStorage.getItem('obsidian_cinema_is_pro') === 'true';

// Genre aisles, biggest first; small genres share an "Everything Else" aisle
export function buildAisles(movies) {
  const map = new Map();
  movies.forEach((m) => {
    const g = genreName((m.genres || [])[0]) || 'Everything Else';
    if (!map.has(g)) map.set(g, []);
    map.get(g).push(m);
  });
  let aisles = [...map.entries()].map(([name, items]) => ({ name, items }));
  aisles.sort((a, b) => b.items.length - a.items.length);
  const big = aisles.filter((a) => a.name !== 'Everything Else').slice(0, 11);
  const rest = aisles.filter((a) => !big.includes(a)).flatMap((a) => a.items);
  if (rest.length) big.push({ name: 'Everything Else', items: rest });
  return big.map((a, i) => ({ id: 'aisle-' + i, number: i + 1, name: a.name, items: [...a.items].sort(byTitle) }));
}

export const newReleases = (movies) => [...movies].filter((m) => m.added_at).sort((a, b) => b.added_at - a.added_at).slice(0, 18);

const STAFF = ['Kevin, Asst. Manager', 'Dana, Weekends', 'Big Mike', 'Tiffani (with an i)', 'Rod, Night Shift', 'Gail, Since 1989'];
const NOTES = [
  "Watched this on my break. Twice. Don't tell Kevin.",
  'If you don\'t like it, the return slot is right there.',
  'Better than the popcorn. And the popcorn is GOOD.',
  'Rewound it myself. You\'re welcome.',
  'I cried. Rod cried. Rod never cries.',
  'Perfect for a Friday night. Or a Tuesday. I don\'t judge.',
  'Rented it 14 times. The late fees were worth it.',
  'My mom says it\'s a classic. Mom is always right.',
  'Not scary at all. (Sleep with the lights on.)',
  'Five stars. Would rewind again.',
];

export function staffPicks(movies) {
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAVORITES_KEY)) || []; } catch { favs = []; }
  const favSet = new Set(favs.map(String));
  let list = movies.filter((m) => favSet.has(String(m.id)));
  if (list.length < 6) list = [...list, ...[...movies].filter((m) => !favSet.has(String(m.id)) && m.rating).sort((a, b) => (b.rating || 0) - (a.rating || 0))];
  return list.slice(0, 8).map((m, i) => ({ movie: m, staff: STAFF[i % STAFF.length], note: NOTES[(hash('notes') + i) % NOTES.length] }));
}

// The sticker on the box
export function priceTag(m, newIds) {
  if (newIds && newIds.has(m.id)) return { label: 'NEW RELEASE', price: '$3.99', nights: '2 NIGHTS', tone: 'new' };
  if (m.year && m.year < 1990) return { label: 'CLASSIC', price: '99¢', nights: '7 NIGHTS', tone: 'classic' };
  return { label: 'RENTAL', price: '$1.99', nights: '5 NIGHTS', tone: 'std' };
}
export const hasRewindSticker = (m) => hash(m.id + 'rw') % 3 === 0;

const PA = [
  (t) => `Attention shoppers: whoever returned "${t}" without rewinding it, please see the front desk.`,
  () => 'Attention shoppers: the store closes at midnight. Late fees never close.',
  (t) => `Good news, members: "${t}" is back in stock. All one copy of it.`,
  () => 'Reminder: please do not eat the display popcorn. It is from 1997.',
  () => 'Kevin, please come to the front desk. Kevin. The VCR is eating a tape again.',
  (t) => `Can't decide? Staff recommend "${t}". Staff also recommend not asking Rod.`,
  () => 'Attention shoppers: the Horror aisle lights are flickering on purpose. Probably.',
  () => 'Membership cards are free. Your dignity, at the late-fee desk, is not.',
];
export function paAnnouncement(movies, n) {
  const t = movies.length ? movies[hash('pa' + n) % movies.length].title : 'a movie';
  return PA[n % PA.length](t);
}

const LATE = [
  'LATE FEE $1.99/DAY. WE WILL FIND YOU.',
  'LATE FEE $1.99/DAY OR ONE (1) FIRSTBORN',
  'LATE FEES ARE HOW KEVIN PAYS RENT',
  'RETURN BY MIDNIGHT. NOT 12:01. MIDNIGHT.',
];
export function receipt(m, newIds) {
  const now = new Date();
  const tag = priceTag(m, newIds);
  const nights = parseInt(tag.nights, 10) || 3;
  const due = new Date(now.getTime() + nights * 86400000);
  return {
    member: String(1000000 + (hash(m.id) % 8999999)),
    date: now.toLocaleDateString(undefined, { month: '2-digit', day: '2-digit', year: '2-digit' }),
    time: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    due: due.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase(),
    price: tag.price, nights: tag.nights, late: pick(LATE, m.id + now.getDate()),
  };
}

export function playTitle(m) {
  const file = partsOf(m)[0] && partsOf(m)[0].file_path;
  if (!file) return false;
  try {
    const a = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '{}');
    a[m.id] = a[m.id] || { views: 0, plays: 0, lastView: 0 };
    a[m.id].plays++;
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(a));
  } catch { /* ignore */ }
  if (window.electronAPI && window.electronAPI.openPath) window.electronAPI.openPath(file);
  return true;
}

export const castNames = (m) => (m.cast || []).slice(0, 4).map((c) => (typeof c === 'object' ? c.name : c)).filter(Boolean);
export const genreList = (m) => (m.genres || []).map(genreName).filter(Boolean);
