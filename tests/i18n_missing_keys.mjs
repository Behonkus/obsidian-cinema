// Lists tr()/t() string literals in the given source files that are missing from each language dictionary
import fs from 'fs';
import path from 'path';
const root = '/app/frontend/src';
const load = (l) => {
  const src = fs.readFileSync(`${root}/lib/i18n/${l}.js`, 'utf8').replace(/export\s+default/, 'return');
  return new Function(src)();
};
const langs = ['de', 'es', 'fr', 'uk'];
const dicts = Object.fromEntries(langs.map((l) => [l, load(l)]));
const files = process.argv.slice(2);
const re = /\b(?:tr|t)\(\s*(["'])((?:\\.|(?!\1).)*)\1/g;
const missing = {};
for (const f of files) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  let m;
  while ((m = re.exec(s))) {
    let key;
    try { key = JSON.parse('"' + m[2].replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"') + '"'); } catch { key = m[2]; }
    for (const l of langs) if (!(key in dicts[l])) (missing[key] ||= new Set()).add(l);
  }
}
const keys = Object.keys(missing);
console.log('missing keys:', keys.length);
for (const k of keys.slice(0, 80)) console.log([...missing[k]].join(','), '|', k);
