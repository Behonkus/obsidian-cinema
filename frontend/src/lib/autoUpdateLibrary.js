const KEY = 'obsidian_cinema_auto_update_library';
export const getAutoUpdateLibrary = () => localStorage.getItem(KEY) !== 'off';
export const setAutoUpdateLibrary = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');
const DELAY_KEY = 'obsidian_cinema_auto_update_quiet_start';
export const getQuietStart = () => localStorage.getItem(DELAY_KEY) === 'on';
export const setQuietStart = (on) => localStorage.setItem(DELAY_KEY, on ? 'on' : 'off');
// How long after opening the start-up folder check waits
export const startupScanDelay = () => (getQuietStart() ? 60000 : 3000);
