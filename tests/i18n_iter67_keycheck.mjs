// iter67: static check that tr()/t() keys used in the four translated pages exist in de/es/fr/uk dictionaries
import fs from 'fs';
const dir = '/app/frontend/src/lib/i18n/';
const dicts = {};
for (const l of ['de', 'es', 'fr', 'uk']) {
  let src = fs.readFileSync(dir + l + '.js', 'utf8');
  src = src.replace(/export default \w+;?/, '').replace(/^const \w+ =/m, 'return');
  dicts[l] = new Function(src)();
}
const files = ['pages/LandingPage.jsx','components/LandingFaq.jsx','components/LandingNewFeatures.jsx','components/ScreenshotGallery.jsx','components/DownloadGuideModal.jsx','pages/AccountDashboard.jsx','pages/LoginPage.jsx','pages/EulaPage.jsx','pages/UpgradePage.jsx','pages/LicenseActivationPage.jsx','lib/tourSlides.js'];
for (const f of files) {
  const s = fs.readFileSync('/app/frontend/src/' + f, 'utf8');
  const keys = new Set();
  for (const m of s.matchAll(/\b(?:tr|t|trn)\(\s*(?:\w+\s*,\s*)?(["'`])((?:\\.|(?!\1).)*)\1/g)) keys.add(m[2].replace(/\\(["'])/g, '$1'));
  const miss = {};
  for (const k of keys) for (const l in dicts) if (!(k in dicts[l])) (miss[k] ||= []).push(l);
  console.log(f, 'keys', keys.size, 'missing', JSON.stringify(miss));
}
