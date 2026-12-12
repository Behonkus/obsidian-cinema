const KEY = 'obsidian_cinema_auto_update_library';
export const getAutoUpdateLibrary = () => localStorage.getItem(KEY) !== 'off';
export const setAutoUpdateLibrary = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');
const DELAY_KEY = 'obsidian_cinema_auto_update_quiet_start';
export const getQuietStart = () => localStorage.getItem(DELAY_KEY) === 'on';
export const setQuietStart = (on) => localStorage.setItem(DELAY_KEY, on ? 'on' : 'off');
// How long after opening the start-up folder check waits
export const startupScanDelay = () => (getQuietStart() ? 60000 : 0);

// Calls fn once the user has stopped clicking, typing and scrolling for quietMs (or after maxWaitMs regardless)
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
export function runWhenIdle(fn, quietMs = 4000, maxWaitMs = 120000) {
  let timer = null;
  const started = Date.now();
  const stop = () => { clearTimeout(timer); ACTIVITY.forEach(e => window.removeEventListener(e, bump, true)); };
  const fire = () => { stop(); fn(); };
  function bump() {
    clearTimeout(timer);
    timer = setTimeout(fire, Math.max(0, Math.min(quietMs, maxWaitMs - (Date.now() - started))));
  }
  ACTIVITY.forEach(e => window.addEventListener(e, bump, { capture: true, passive: true }));
  bump();
  return stop;
}
