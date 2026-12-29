const fs=require('fs');const DIR='/app/frontend/src/lib/i18n/';
const load=(f)=>{const s=fs.readFileSync(f,'utf8').replace(/export default\s+/,'module.exports=');const m={exports:{}};new Function('module',s)(m);return m.exports;};
const P=load(DIR+'plurals.js');const A=JSON.parse(fs.readFileSync('actors_plurals.json','utf8'));
A.en={one:'{n} actor',other:'{n} actors'};
for(const l in A){const f={};for(const c in A[l])f[c]=A[l][c].replace(/ё/g,'е');P[l]=P[l]||{};P[l]['{n} actors']=f;}
fs.writeFileSync(DIR+'plurals.js','// Plural forms per language, picked by Intl.PluralRules from the {n} count\nconst plurals = '+JSON.stringify(P,null,1)+';\nexport default plurals;\n');
let z=fs.readFileSync(DIR+'zh.js','utf8');z=z.replace('"{h}h {m}m": "{h}时{m}分"','"{h}h {m}m": "{h}小时{m}分钟"').replace('"{m}m": "{m}分"','"{m}m": "{m}分钟"');fs.writeFileSync(DIR+'zh.js',z);
console.log('ok', Object.keys(P).length);
