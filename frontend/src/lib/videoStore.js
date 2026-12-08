// Throwback Video Mode: data and jokes for the Retro Video store
import { partsOf } from "@/lib/multiPart";

export const STORE_NAME = "RETRO VIDEO";
export const MODE_NAME = "Throwback Video Mode";
const MEMBER_KEY = 'obsidian_cinema_store_member';
const FAVORITES_KEY = 'obsidian_cinema_favorites';
const ACTIVITY_KEY = 'obsidian_cinema_activity';
export const SOUND_KEY = 'obsidian_cinema_store_sound';
export const THROWBACK_KEY = 'obsidian_cinema_throwback_mode';
export const isThrowback = () => localStorage.getItem(THROWBACK_KEY) === 'on';
export const setThrowback = (on) => localStorage.setItem(THROWBACK_KEY, on ? 'on' : 'off');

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
  return big.map((a, i) => ({ id: 'aisle-' + i, number: i + 1, name: a.name, horror: /horror/i.test(a.name), items: [...a.items].sort(byTitle) }));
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

// The sticker on the box (no prices: everything here is the user's own copy)
export function priceTag(m, newIds) {
  if (newIds && newIds.has(m.id)) return { label: 'NEW RELEASE', nights: '2 NIGHTS', tone: 'new' };
  if (m.year && m.year < 1990) return { label: 'CLASSIC', nights: '7 NIGHTS', tone: 'classic' };
  return { label: 'IN STOCK', nights: '5 NIGHTS', tone: 'std' };
}
export const hasRewindSticker = (m) => hash(m.id + 'rw') % 3 === 0;

const PA = [
  (t) => `Attention shoppers: whoever returned "${t}" without rewinding it, please see the front desk.`,
  () => 'Attention shoppers: the store closes at midnight. Your library never does.',
  (t) => `Good news, members: "${t}" is back in stock. All one copy of it.`,
  () => 'Reminder: please do not eat the display popcorn. It is from 1997.',
  () => 'Kevin, please come to the front desk. Kevin. The VCR is eating a tape again.',
  (t) => `Can't decide? Staff recommend "${t}". Staff also recommend not asking Rod.`,
  () => 'Attention shoppers: the Horror aisle lights are flickering on purpose. Probably.',
  () => 'Membership cards are free at Member Services. Everything here is free. It is your own collection.',
  () => 'Attention shoppers: candy at the counter is imaginary but emotionally satisfying.',
];
export function paAnnouncement(movies, n) {
  const t = movies.length ? movies[hash('pa' + n) % movies.length].title : 'a movie';
  return PA[n % PA.length](t);
}

const LATE = [
  'LATE FEE: ONE (1) DISAPPOINTED LOOK FROM KEVIN',
  'LATE FEE: YOU MUST LISTEN TO ROD TALK ABOUT LASERDISC',
  'LATE FEES ARE FICTIONAL. KEVIN IS NOT.',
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
    nights: tag.nights, late: pick(LATE, m.id + now.getDate()),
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

// Over-the-top impulse candy at the counter (made-up brands, purely decorative, never priced)
export const CANDY = {
  sour_wormz: { name: 'Sour Wormz', w: 104, joke: 'Your face will do that thing. You know the thing.', pitch: 'Sour Wormz? They are... extra sour. Just saying.' },
  choco_bricks: { name: 'Choco Bricks', w: 98, joke: 'Built to last. Structurally sound. Delicious.', pitch: 'Choco Bricks. King size. For a king. You.' },
  malt_moons: { name: 'Malt Moons', w: 112, joke: 'Over the moon now. Under the couch later.', pitch: 'Malt Moons just came in. New flavor. Same moons.' },
  red_reels: { name: 'Red Reels', w: 84, joke: 'Twisted licorice. Like the ending of every 90s thriller.', pitch: 'Red Reels go great with a thriller. Or a Tuesday.' },
  giant_bar: { name: 'Mega Munch', w: 140, joke: 'Share size. Nobody in history has ever shared it.', pitch: 'Mega Munch. Share size. Don\'t share.' },
  popcorn_tub: { name: 'Pop-A-Lot Mega Tub', w: 132, joke: 'Mega Tub. You will find kernels in your couch until 2031.', pitch: 'Movie without popcorn? In THIS store?' },
  gumball: { name: 'Gumballs', w: 82, joke: 'You turn the crank. Nothing comes out. Classic.', pitch: 'Gumball machine works now. Mostly. Kick it twice.' },
  lolli_jar: { name: 'Lolli-Pops', w: 100, joke: 'One lollipop for the road. And one for the other road.', pitch: 'Grab a Lolli-Pop. Kevin counts them. Do not tell Kevin.' },
  clip_strip: { name: 'Gummy Stars', w: 48, joke: 'Gummy Stars. Five stars. Would chew again.', pitch: 'Those Gummy Stars are hanging right there. Looking at you.' },
  soda_fridge: { name: 'Fizz Cola', w: 168, joke: 'Fizz Cola: 40% more fizz than is legally advisable.', pitch: 'Ice cold Fizz Cola. The fridge hums for you.' },
};
export const candyImg = (id) => `${process.env.PUBLIC_URL}/store/${id}.webp`;
export const BURSTS = { sour_wormz: 'EXTRA SOUR!', choco_bricks: 'KING SIZE!', malt_moons: 'NEW!', red_reels: '30% MORE!', giant_bar: 'SHARE SIZE!', popcorn_tub: 'MEGA!', lolli_jar: 'SWIRLY!' };
export const basketJoke = (n) => n < 3 ? null : n < 6 ? `That's ${n} imaginary snacks. Gail is impressed and slightly worried.` : n < 10 ? `${n} snacks. Kevin has started a tab. It is also imaginary.` : `${n} snacks?! The basket is legally a shopping cart now.`;

// Return slot verdicts
const VERDICTS = [
  { ok: true, title: 'REWOUND!', text: 'Kevin holds the tape up to the light and nods slowly. You are a model member.' },
  { ok: false, title: 'NOT REWOUND', text: 'Gail sighs loudly enough for the whole store to hear. No fee, just shame.' },
  { ok: true, title: 'RETURNED EARLY', text: 'Returned two days early. Suspicious. Rod is writing it down.' },
  { ok: false, title: 'WRONG BOX', text: 'The tape inside is a recording of a 1994 bowling final. It still counts.' },
  { ok: true, title: 'PERFECT CONDITION', text: 'Tracking is crisp. The VCR at the counter purrs in approval.' },
];
export const returnVerdict = (m) => VERDICTS[hash(m.id + Date.now()) % VERDICTS.length];

export function recentlyPlayed(movies) {
  let a = {};
  try { a = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '{}'); } catch { a = {}; }
  const played = movies.filter((m) => a[m.id] && a[m.id].plays > 0);
  return (played.length ? played : movies).slice(0, 8);
}

// Membership card details, kept on this computer
export function getMember() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(MEMBER_KEY) || '{}'); } catch { saved = {}; }
  const number = saved.number || String(4000 + Math.floor(Math.random() * 5000)) + ' ' + String(100000 + Math.floor(Math.random() * 899999));
  const since = saved.since || new Date().getFullYear();
  if (!saved.number) localStorage.setItem(MEMBER_KEY, JSON.stringify({ ...saved, number, since }));
  return { name: saved.name || '', number, since };
}
export const saveMemberName = (name) => localStorage.setItem(MEMBER_KEY, JSON.stringify({ ...getMember(), name }));

// Previously Viewed bin: titles not played (or even opened) for a long time
export function forgottenTitles(movies) {
  let a = {};
  try { a = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '{}'); } catch { a = {}; }
  const yearAgo = Date.now() - 365 * 86400000;
  const last = (m) => (a[m.id] && a[m.id].lastView) || m.added_at || 0;
  return movies.filter((m) => last(m) < yearAgo).sort((x, y) => last(x) - last(y)).slice(0, 30);
}
