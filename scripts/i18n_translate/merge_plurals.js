const fs=require('fs');const DIR='/app/frontend/src/lib/i18n/';
const load=(f)=>{const s=fs.readFileSync(f,'utf8').replace(/export default\s+/,'module.exports=');const m={exports:{}};new Function('module',s)(m);return m.exports;};
const P=load(DIR+'plurals.js');const A=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const l in A){P[l]=P[l]||{};Object.assign(P[l],A[l]);}
fs.writeFileSync(DIR+'plurals.js','// Plural forms per language, picked by Intl.PluralRules from the {n} count\nconst plurals = '+JSON.stringify(P,null,1)+';\nexport default plurals;\n');
console.log('merged', Object.keys(A).length);
