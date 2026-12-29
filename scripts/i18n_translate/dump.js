const fs=require('fs');
const load=(f)=>{const s=fs.readFileSync(f,'utf8').replace(/export default\s+/,'module.exports=');const m={exports:{}};new Function('module',s)(m);return m.exports;};
const out={};
for (const l of ['de','es','fr','uk']) out[l]=load(l+'.js');
out.plurals=load('plurals.js');
fs.writeFileSync('/app/scripts/i18n_translate/src.json',JSON.stringify(out));
const keys=new Set();for(const l of ['de','es','fr','uk'])Object.keys(out[l]).forEach(k=>keys.add(k));
console.log('dict keys union',keys.size, ['de','es','fr','uk'].map(l=>Object.keys(out[l]).length));
for(const l in out.plurals){const v=out.plurals[l];const cats=new Set();Object.values(v).forEach(f=>Object.keys(f).forEach(c=>cats.add(c)));console.log(l,Object.keys(v).length,[...cats]);}
