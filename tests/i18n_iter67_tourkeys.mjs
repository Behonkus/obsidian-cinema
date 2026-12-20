// iter67: tour 1.8.0 strings present in de/es/fr/uk dicts
import fs from 'fs';
const dir = '/app/frontend/src/lib/i18n/';
const dicts = {};
for (const l of ['de','es','fr','uk']) { let s = fs.readFileSync(dir+l+'.js','utf8').replace(/export default \w+;?/,'').replace(/^const \w+ =/m,'return'); dicts[l]=new Function(s)(); }
const src = fs.readFileSync('/app/frontend/src/lib/tourSlides.js','utf8');
const block = src.split('"1.7.9"')[0];
const keys = [...block.matchAll(/"((?:\\.|[^"\\])*)"/g)].map(m=>JSON.parse('"'+m[1]+'"')).filter(k=>/[a-z]/i.test(k) && !k.startsWith('from-') && k!=='1.8.0');
for (const k of keys) { const miss = Object.keys(dicts).filter(l=>!(k in dicts[l])); console.log(miss.length? 'MISSING '+miss : 'ok', '|', k, '| de:', dicts.de[k]); }
