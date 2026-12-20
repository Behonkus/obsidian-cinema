// iter64: static check of trnWord (unit word under Binge Clock counters) + 'Only {n} movies' across languages, replicating lib/i18n.js t/trn logic
import fs from 'fs';
const src = fs.readFileSync('/app/frontend/src/lib/i18n/plurals.js', 'utf8').replace(/export\s+default/, 'return').replace(/^import.*$/mg, '');
const plurals = new Function(src)();
const load = (l) => new Function(fs.readFileSync(`/app/frontend/src/lib/i18n/${l}.js`, 'utf8').replace(/export\s+default/, 'return'))();
const LOC = { en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', uk: 'uk-UA' };
for (const lang of Object.keys(LOC)) {
  const dict = lang === 'en' ? {} : load(lang);
  const rules = new Intl.PluralRules(LOC[lang]);
  const fmt = (n) => n.toLocaleString(LOC[lang]);
  const t = (text, vars) => {
    const forms = vars && (plurals[lang] || {})[text];
    let out = (forms && (forms[rules.select(vars.n)] || forms.other)) || dict[text] || text;
    if (vars) for (const k of Object.keys(vars)) out = out.split(`{${k}}`).join(typeof vars[k] === 'number' ? fmt(vars[k]) : vars[k]);
    return out;
  };
  const trn = (n, one, other) => {
    const key = '{n} ' + other;
    if ((plurals[lang] || {})[key] || dict[key]) return t(key, { n });
    return fmt(n) + ' ' + t(n === 1 ? one : other);
  };
  const trnWord = (n, one, other) => trn(n, one, other).replace(fmt(n), '').trim();
  const res = [];
  for (const [n, o, p] of [[1, 'hour', 'hours'], [2, 'hour', 'hours'], [5, 'hour', 'hours'], [1068, 'hour', 'hours'], [21, 'hour', 'hours'], [1, 'day', 'days'], [2, 'day', 'days'], [44.5, 'day', 'days'], [6.4, 'week', 'weeks'], [1.5, 'month', 'months'], [1, 'month', 'months'], [0, 'day', 'days']])
    res.push(`${fmt(n)}→${trnWord(n, o, p)}`);
  console.log(lang, res.join(' | '));
  console.log('   only:', [1, 2, 5, 21].map((n) => t('Only {n} movies', { n })).join(' | '), '| tooltip:', [1, 3, 5].map((n) => trn(n, 'movie', 'movies')).join(' | '), '| need2:', t('Need at least 2 movies'));
}
