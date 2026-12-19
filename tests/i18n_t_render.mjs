// Render selected keys through a copy of t() for each language: checks {vars} substitution and edge-space preservation
import fs from 'fs';
const load = (l) => { const src = fs.readFileSync(`/app/frontend/src/lib/i18n/${l}.js`, 'utf8').replace(/export default/, 'return'); return new Function(src)(); };
const KEYS = [["\"{title}\" now has {n} parts", { title: "Heat", n: 3 }], ["Merged {n} multi-part titles into single cards", { n: 2 }], ["What's new in v{v}", { v: "1.8.0" }], ["New in v{v}:", { v: "1.8.0" }], ["Start · {n} posters", { n: 4 }], ["Auto-matching {n} new titles with TMDB…", { n: 7 }], ["Moved {n} titles to {label}", { n: 3, label: 'Movies' }], ["What's new in v", null], ["New in v", null], ["The update couldn't download automatically. Download v", null], ["Merged ", null], ["Opening: ", null]];
for (const l of ['de', 'es', 'fr', 'uk']) {
  const dict = load(l);
  const t = (text, vars) => { let out = dict[text] || text; if (out !== text) out = text.match(/^\s*/)[0] + out.trim() + text.match(/\s*$/)[0]; if (vars) Object.keys(vars).forEach(k => { out = out.split(`{${k}}`).join(vars[k]); }); return out; };
  console.log('==', l);
  for (const [k, v] of KEYS) console.log('  ' + JSON.stringify(t(k, v) + (v ? '' : 'X1.8.0')));
}
