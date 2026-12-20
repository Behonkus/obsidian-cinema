// iter63: static sanity of plurals.js (all placeholders kept in each form, percent keys not pluralised, '{n} in the last 7 days' form stable) + new keys present
import fs from 'fs';
const src = fs.readFileSync('/app/frontend/src/lib/i18n/plurals.js', 'utf8').replace(/export\s+default/, 'return').replace(/^import.*$/mg, '');
const plurals = new Function(src)();
const load = (l) => new Function(fs.readFileSync(`/app/frontend/src/lib/i18n/${l}.js`, 'utf8').replace(/export\s+default/, 'return'))();
const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
let bad = 0;
for (const [lang, keys] of Object.entries(plurals)) {
  for (const [key, forms] of Object.entries(keys)) {
    for (const [cat, f] of Object.entries(forms)) {
      if (ph(f) !== ph(key)) { bad++; console.log('PLACEHOLDER', lang, cat, JSON.stringify(key), '=>', JSON.stringify(f)); }
    }
    if (/%/.test(key)) console.log('PERCENT-PLURAL', lang, JSON.stringify(key), JSON.stringify(forms));
    if (/last 7 days/.test(key)) console.log('LAST7', lang, JSON.stringify(forms));
  }
}
console.log('placeholder problems:', bad);
const NEW = ['Library updated', 'Updating library', 'Everything is up to date', '{n} added', '{n} removed', '({a} directors across {b} films)', '{n} chars', 'Merge into {g}', 'Save', 'Rating set to {r}', 'Rating removed', '{n} films', 'film', 'films', '{n} genres', '{n} titles'];
for (const l of ['de', 'es', 'fr', 'uk']) {
  const d = load(l);
  const miss = NEW.filter((k) => !(k in d) && !((plurals[l] || {})[k]));
  console.log(l, 'missing:', JSON.stringify(miss));
}
// render check for key strings in each lang
const LOC = { en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', uk: 'uk-UA' };
for (const l of ['en', 'de', 'es', 'fr', 'uk']) {
  const d = l === 'en' ? {} : load(l); const rules = new Intl.PluralRules(LOC[l]);
  const t = (k, v) => { const f = (plurals[l] || {})[k]; const n = v.n ?? Object.values(v).find(x => typeof x === 'number'); let o = (f && (f[rules.select(n)] || f.other)) || d[k] || k; for (const x in v) o = o.split(`{${x}}`).join(typeof v[x] === 'number' ? v[x].toLocaleString(LOC[l]) : v[x]); return o; };
  const out = [];
  for (const n of [1, 2, 4, 5, 21]) out.push(t('{n} films', { n }), t('{n} genres', { n }));
  out.push(t('({a} directors across {b} films)', { a: 17, b: 21 }), t('{n} chars', { n: 7 }));
  const last7 = Object.keys(plurals.en || {}).find(k => /last 7 days/.test(k));
  if (last7) for (const n of [1, 3, 5]) out.push(t(last7, { n }));
  console.log('==', l, JSON.stringify(out));
}
