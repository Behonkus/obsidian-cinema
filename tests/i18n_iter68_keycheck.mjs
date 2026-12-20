// iter68: static check of iteration_67 fixes - new keys exist in de/es/fr/uk, and specific wording fixes
import fs from 'fs';
const dir = '/app/frontend/src/lib/i18n/';
const dicts = {};
for (const l of ['de', 'es', 'fr', 'uk']) {
  let src = fs.readFileSync(dir + l + '.js', 'utf8');
  src = src.replace(/export default \w+;?/, '').replace(/^const \w+ =/m, 'return');
  dicts[l] = new Function(src)();
}
const files = ['components/LanguagePicker.jsx', 'pages/SettingsPage.jsx'];
for (const f of files) {
  const s = fs.readFileSync('/app/frontend/src/' + f, 'utf8');
  const keys = new Set();
  for (const m of s.matchAll(/\b(?:tr|t|trn)\(\s*(?:\w+\s*,\s*)?(["'`])((?:\\.|(?!\1).)*)\1/g)) keys.add(m[2].replace(/\\(["'])/g, '$1'));
  const miss = {};
  for (const k of keys) for (const l in dicts) if (!(k in dicts[l])) (miss[k] ||= []).push(l);
  console.log(f, 'keys', keys.size, 'missing', JSON.stringify(miss).slice(0, 800));
}
const want = ['Welcome to 1.8.0', 'Now in 5 languages', "That's the tour", '- Save {p}!', '{p} off — special offer', 'Free', '5 languages', 'Movie details in your language', 'Local numbers & dates', 'Translated PDF catalogue', 'Pro works offline', 'The agreement below is in English, which is the binding version.', 'Updates quietly in the background', 'User Guide in Settings → About', 'Got it', 'Choose your language here', 'Windows Desktop App', 'Go to'];
for (const k of want) console.log(JSON.stringify(k), Object.fromEntries(Object.keys(dicts).map(l => [l, dicts[l][k]])));
// scan uk for leftovers
const ukv = JSON.stringify(dicts.uk);
for (const bad of ['Збережи', 'Зеконом', 'аккаунт', 'Мережеві шари', 'додаток', 'довідник', 'у налаштування →']) console.log('uk contains', bad, (ukv.match(new RegExp(bad, 'g')) || []).length);
console.log('de contains "Willkommen zu"', JSON.stringify(dicts.de).includes('Willkommen zu'));
