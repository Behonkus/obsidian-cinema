const fs=require('fs');const DIR='/app/frontend/src/lib/i18n/';
const load=(f)=>{const s=fs.readFileSync(f,'utf8').replace(/export default\s+/,'module.exports=');const m={exports:{}};new Function('module',s)(m);return m.exports;};
const P=load(DIR+'plurals.js');const A=JSON.parse(fs.readFileSync('inmovies_plurals.json','utf8'));
for(const l in A){P[l]=P[l]||{};P[l]['in {n} movies']=A[l];}
fs.writeFileSync(DIR+'plurals.js','// Plural forms per language, picked by Intl.PluralRules from the {n} count\nconst plurals = '+JSON.stringify(P,null,1)+';\nexport default plurals;\n');
const fix={it:'{actors} {inMovies}',nl:'{actors} {inMovies}',ja:'{inMovies}に出演する{actors}'};
for(const l in fix){let s=fs.readFileSync(DIR+l+'.js','utf8');s=s.replace(/\n  "\{actors\} \{inMovies\}": ".*",/, '\n  "{actors} {inMovies}": '+JSON.stringify(fix[l])+',');fs.writeFileSync(DIR+l+'.js',s);}
console.log('ok');
