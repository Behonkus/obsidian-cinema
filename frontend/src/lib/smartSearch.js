// Offline "describe it" search over title, synopsis, tagline, genres and TMDB story tags
const STOP = new Set('a an the all any some every movie movies film films show shows series tv title titles that this these those which who whom with without have has having had in on of for about from into onto to at by as and or but is are was were be been being them they their it its me my i we you your like where there here one ones something stuff thing things kind type sort get got find show me want see watch watching watched good great best really very lot lots of more most involving featuring feature includes including where whose than then so just'.split(' '));

// Each concept also finds its related words (whole words; plurals and -ing/-ed endings are handled)
const GROUPS = [
  ['car', 'cars', 'automobile', 'racing', 'race', 'racer', 'driver', 'driving', 'street racing', 'car chase', 'chase', 'getaway', 'muscle car', 'drag race', 'nascar', 'formula one', 'hot rod'],
  ['fast', 'speed', 'racing', 'race', 'high speed', 'chase'],
  ['shark', 'great white', 'jaws'],
  ['prison', 'prisoner', 'inmate', 'jail', 'convict', 'penitentiary', 'incarceration', 'imprison', 'imprisoned', 'death row', 'prison break', 'escape'],
  ['relationship', 'romance', 'romantic', 'love', 'lover', 'affair', 'falls in love', 'marriage', 'dating', 'love affair', 'couple'],
  ['alien', 'extraterrestrial', 'ufo', 'alien invasion', 'flying saucer'],
  ['zombie', 'undead', 'living dead'],
  ['ghost', 'haunted', 'haunt', 'haunting', 'spirit', 'paranormal', 'poltergeist'],
  ['vampire', 'dracula', 'bloodsucker'],
  ['werewolf', 'lycanthrope'],
  ['witch', 'witchcraft', 'sorcery', 'coven'],
  ['robot', 'android', 'cyborg', 'artificial intelligence', 'machine'],
  ['heist', 'robbery', 'bank robbery', 'thief', 'thieves', 'steal', 'con man', 'burglary'],
  ['war', 'soldier', 'battle', 'army', 'military', 'world war ii', 'vietnam war', 'combat'],
  ['space', 'astronaut', 'outer space', 'spaceship', 'spacecraft', 'planet', 'galaxy', 'space travel'],
  ['dog', 'puppy', 'canine', 'pet'],
  ['cat', 'kitten', 'feline'],
  ['horse', 'stallion', 'pony', 'rodeo'],
  ['dinosaur', 'jurassic', 't rex', 'prehistoric'],
  ['monster', 'creature', 'beast', 'kaiju'],
  ['police', 'cop', 'detective', 'officer', 'police officer', 'sheriff', 'fbi'],
  ['killer', 'serial killer', 'murderer', 'murder', 'slasher', 'psychopath'],
  ['mafia', 'mob', 'mobster', 'gangster', 'gang', 'organized crime', 'cartel'],
  ['drug', 'drugs', 'cocaine', 'heroin', 'drug dealer', 'narcotics', 'drug cartel'],
  ['revenge', 'vengeance', 'avenge', 'payback'],
  ['ocean', 'sea', 'underwater', 'ship', 'boat', 'submarine', 'sailor', 'shipwreck'],
  ['island', 'deserted island', 'castaway', 'stranded'],
  ['survival', 'survive', 'stranded', 'wilderness'],
  ['plane', 'airplane', 'pilot', 'plane crash', 'flight', 'airport'],
  ['train', 'railway', 'locomotive', 'subway'],
  ['school', 'high school', 'student', 'teacher', 'college', 'teenager', 'teen'],
  ['christmas', 'santa claus', 'holiday', 'xmas'],
  ['halloween', 'trick or treat'],
  ['kidnap', 'kidnapping', 'abduction', 'hostage', 'ransom'],
  ['boxing', 'boxer', 'fighter', 'martial arts', 'kung fu', 'karate'],
  ['sport', 'sports', 'football', 'baseball', 'basketball', 'soccer', 'hockey', 'coach', 'team'],
  ['superhero', 'superpower', 'super power', 'marvel comics', 'dc comics', 'vigilante'],
  ['magic', 'wizard', 'magician', 'spell', 'sorcerer'],
  ['pirate', 'pirates', 'buccaneer', 'treasure'],
  ['treasure', 'treasure hunt', 'gold', 'lost city'],
  ['apocalypse', 'post apocalyptic', 'end of the world', 'dystopia', 'nuclear war'],
  ['time travel', 'time machine', 'time loop'],
  ['spy', 'espionage', 'secret agent', 'cia', 'mi6', 'secret service'],
  ['western', 'cowboy', 'outlaw', 'gunslinger', 'wild west'],
  ['music', 'musician', 'band', 'singer', 'rock band', 'concert', 'musical'],
  ['dance', 'dancer', 'dancing', 'ballet'],
  ['family', 'father', 'mother', 'parent', 'son', 'daughter', 'siblings'],
  ['friendship', 'friend', 'friends', 'best friend', 'buddy'],
  ['wedding', 'bride', 'groom', 'marriage'],
  ['cancer', 'illness', 'terminal illness', 'disease', 'hospital'],
  ['virus', 'pandemic', 'outbreak', 'epidemic', 'infection'],
  ['hacker', 'computer', 'hacking', 'cyber'],
  ['king', 'queen', 'royal', 'prince', 'princess', 'kingdom', 'monarchy'],
  ['knight', 'medieval', 'sword', 'castle'],
  ['ninja', 'samurai'],
  ['clown', 'circus', 'carnival'],
  ['snake', 'snakes', 'serpent'],
  ['spider', 'spiders', 'tarantula'],
  ['bear', 'grizzly'],
  ['crocodile', 'alligator'],
];
const SYN = new Map();
GROUPS.forEach(g => g.forEach(w => { const s = SYN.get(w) || new Set(); g.forEach(x => s.add(x)); SYN.set(w, s); }));

const PHRASES = [...SYN.keys()].filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);

const singular = (w) => {
  for (const c of [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, '')]) if (SYN.has(c)) return c;
  return w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
};

// "movies about relationships with prisoners" -> [[relationship, romance…], [prisoner, inmate…]]
export function parseSmartQuery(query) {
  let q = ' ' + String(query || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/'s\b/g, '').replace(/\s+/g, ' ') + ' ';
  const concepts = [];
  PHRASES.forEach(p => { if (q.includes(' ' + p + ' ')) { concepts.push([...SYN.get(p)]); q = q.replace(' ' + p + ' ', ' '); } });
  q.split(' ').filter(w => w.length > 1 && !STOP.has(w)).forEach(w => {
    const s = singular(w);
    concepts.push(SYN.has(s) ? [...SYN.get(s)] : [s]);
  });
  return concepts;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termRe = (t) => new RegExp('\\b' + esc(t).replace(/ /g, '[\\s-]+') + '(s|es|ed|ing|er|ers|d)?\\b');

const fieldCache = new WeakMap();
function fieldsOf(m) {
  let f = fieldCache.get(m);
  if (!f) {
    const genres = (m.genres || []).map(g => (g && g.name) || String(g)).join(' ');
    f = [
      [(m.keywords || []).join(' | ').toLowerCase(), 3],
      [String(m.title || '').toLowerCase(), 2],
      [String(m.tagline || '').toLowerCase(), 2],
      [String(m.overview || '').toLowerCase(), 2],
      [genres.toLowerCase(), 1],
    ];
    fieldCache.set(m, f);
  }
  return f;
}

// Returns Map(id -> score) of titles that match enough of the described ideas; plainMatch gives classic hits a boost
export function smartScores(movies, query, plainMatch) {
  const concepts = parseSmartQuery(query);
  const out = new Map();
  if (!concepts.length) return out;
  const regs = concepts.map(c => c.map(termRe));
  const lower = query.toLowerCase().trim();
  const all = [];
  movies.forEach(m => {
    const fields = fieldsOf(m);
    let hit = 0, score = 0;
    regs.forEach(rs => {
      let best = 0;
      fields.forEach(([text, w]) => { if (w > best && text && rs.some(r => r.test(text))) best = w; });
      if (best) { hit++; score += best; }
    });
    if (plainMatch && plainMatch(m, lower)) { hit = concepts.length; score += 10; }
    if (hit) all.push([m.id, hit, hit * 100 + score]);
  });
  // Titles matching every idea when there are enough of them; otherwise also near-misses, ranked lower
  const full = all.filter(x => x[1] === concepts.length).length;
  const need = full >= 3 || concepts.length === 1 ? concepts.length : Math.max(1, concepts.length - 1);
  all.forEach(([id, hit, sc]) => { if (hit >= need) out.set(id, sc); });
  return out;
}
