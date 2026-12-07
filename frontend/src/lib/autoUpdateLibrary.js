const KEY = 'obsidian_cinema_auto_update_library';
export const getAutoUpdateLibrary = () => localStorage.getItem(KEY) !== 'off';
export const setAutoUpdateLibrary = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');
