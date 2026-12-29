// Writes the new language dictionaries, plural forms and genre names from out_<lang>.json
const fs = require('fs');
const DIR = '/app/frontend/src/lib/i18n/';
const NAMES = { pt: 'Portuguese (Brazil)', it: 'Italian', pl: 'Polish', nl: 'Dutch', ru: 'Russian', zh: 'Simplified Chinese', ja: 'Japanese' };
const EXTRA = {
  de: { 'Now in 12 languages': 'Jetzt in 12 Sprachen', '12 languages': '12 Sprachen' },
  es: { 'Now in 12 languages': 'Ahora en 12 idiomas', '12 languages': '12 idiomas' },
  fr: { 'Now in 12 languages': 'Désormais en 12 langues', '12 languages': '12 langues' },
  uk: { 'Now in 12 languages': 'Тепер 12 мовами', '12 languages': '12 мов' },
  pt: { 'Now in 12 languages': 'Agora em 12 idiomas', '12 languages': '12 idiomas' },
  it: { 'Now in 12 languages': 'Ora in 12 lingue', '12 languages': '12 lingue' },
  pl: { 'Now in 12 languages': 'Teraz w 12 językach', '12 languages': '12 języków' },
  nl: { 'Now in 12 languages': 'Nu in 12 talen', '12 languages': '12 talen' },
  ru: { 'Now in 12 languages': 'Теперь на 12 языках', '12 languages': '12 языков' },
  zh: { 'Now in 12 languages': '现已支持12种语言', '12 languages': '12种语言' },
  ja: { 'Now in 12 languages': '12言語に対応', '12 languages': '12言語' },
};
const load = (f) => { const s = fs.readFileSync(f, 'utf8').replace(/export default\s+/, 'module.exports='); const m = { exports: {} }; new Function('module', s)(m); return m.exports; };
const writeDict = (lang, dict, header) => {
  const body = Object.entries(dict).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
  fs.writeFileSync(DIR + lang + '.js', `// ${header}\nconst ${lang} = {\n${body}\n};\nexport default ${lang};\n`);
};

const plurals = load(DIR + 'plurals.js');
const genresExtra = {};
for (const lang of Object.keys(NAMES)) {
  const out = JSON.parse(fs.readFileSync(`/app/scripts/i18n_translate/out_${lang}.json`, 'utf8'));
  writeDict(lang, { ...out.dict, ...EXTRA[lang] }, NAMES[lang]);
  plurals[lang] = out.plurals;
  genresExtra[lang] = out.genres;
  console.log(lang, Object.keys(out.dict).length, 'strings', Object.keys(out.plurals).length, 'plurals', Object.keys(out.genres).length, 'genres');
}
for (const lang of ['de', 'es', 'fr', 'uk']) {
  const src = fs.readFileSync(DIR + lang + '.js', 'utf8');
  const add = Object.entries(EXTRA[lang]).filter(([k]) => !src.includes('\n  ' + JSON.stringify(k) + ':')).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join('');
  const i = src.lastIndexOf('};');
  fs.writeFileSync(DIR + lang + '.js', src.slice(0, i) + add + src.slice(i));
}
fs.writeFileSync(DIR + 'plurals.js', '// Plural forms per language, picked by Intl.PluralRules from the {n} count\nconst plurals = ' + JSON.stringify(plurals, null, 1) + ';\nexport default plurals;\n');
let g = fs.readFileSync(DIR + 'genres.js', 'utf8');
g = g.replace(/\n\/\/ Genre names for the languages added in 1\.8\.0[\s\S]*?Object\.assign\(out, EXTRA\);\n/, '\n');
g = g.replace('export default out;', `// Genre names for the languages added in 1.8.0\nconst EXTRA = ${JSON.stringify(genresExtra, null, 1)};\nObject.assign(out, EXTRA);\nexport default out;`);
fs.writeFileSync(DIR + 'genres.js', g);
console.log('written');
