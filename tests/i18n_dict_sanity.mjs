// Dictionary sanity: placeholders preserved, empty values, values identical to English key
import fs from 'fs';
const root = '/app/frontend/src/lib/i18n';
for (const l of ['de', 'es', 'fr', 'uk']) {
  const src = fs.readFileSync(`${root}/${l}.js`, 'utf8').replace(/export\s+default/, 'return');
  const d = new Function(src)();
  const keys = Object.keys(d);
  const ph = (s) => (String(s).match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join(',');
  const badPh = keys.filter((k) => ph(k) !== ph(d[k]));
  const empty = keys.filter((k) => !String(d[k]).trim());
  const same = keys.filter((k) => d[k] === k && /[a-z]{4}/.test(k));
  const edgeSpace = keys.filter((k) => (/\s$/.test(k) !== /\s$/.test(d[k])) || (/^\s/.test(k) !== /^\s/.test(d[k])));
  console.log(`${l}: keys=${keys.length} placeholderMismatch=${badPh.length} empty=${empty.length} sameAsEnglish=${same.length} edgeSpaceMismatch=${edgeSpace.length}`);
  badPh.slice(0, 5).forEach((k) => console.log('  PH', JSON.stringify(k), '=>', JSON.stringify(d[k])));
  edgeSpace.slice(0, 8).forEach((k) => console.log('  SP', JSON.stringify(k), '=>', JSON.stringify(d[k])));
  same.slice(0, 6).forEach((k) => console.log('  SAME', JSON.stringify(k)));
}
