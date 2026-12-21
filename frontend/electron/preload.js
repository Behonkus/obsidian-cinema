const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // License management
  getLicense: () => ipcRenderer.invoke('license:get'),
  setLicense: (licenseData) => ipcRenderer.invoke('license:set', licenseData),
  clearLicense: () => ipcRenderer.invoke('license:clear'),
  getMachineId: () => ipcRenderer.invoke('license:getMachineId'),
  
  // App info
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  isElectron: () => true,
  
  // Auto-update
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  downloadUpdate: () => ipcRenderer.invoke('update:download'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  getUpdateStatus: () => ipcRenderer.invoke('update:getStatus'),
  onUpdateStatus: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('update-status', handler);
    return () => ipcRenderer.removeListener('update-status', handler);
  },
  removeUpdateListener: () => {
    ipcRenderer.removeAllListeners('update-status');
  },
  
  // Local file system (desktop only)
  getDrives: () => ipcRenderer.invoke('fs:getDrives'),
  listDirectory: (dirPath) => ipcRenderer.invoke('fs:listDirectory', dirPath),
  checkRoots: (roots) => ipcRenderer.invoke('fs:checkRoots', roots),
  rescanFolder: (dirPath, skipList) => ipcRenderer.invoke('fs:rescanFolder', dirPath, skipList),
  watchFolders: (dirs) => ipcRenderer.invoke('fs:watchFolders', dirs),
  onLibraryChanged: (callback) => {
    const handler = (_e, dirs) => callback(dirs);
    ipcRenderer.on('library:changed', handler);
    return () => ipcRenderer.removeListener('library:changed', handler);
  },
  scanForVideos: (dirPath, recursive) => ipcRenderer.invoke('fs:scanForVideos', dirPath, recursive),
  pathExists: (checkPath) => ipcRenderer.invoke('fs:pathExists', checkPath),
  renameFile: (oldPath, newName) => ipcRenderer.invoke('fs:renameFile', oldPath, newName),
  
  // File system access (desktop only)
  openFileDialog: (options) => ipcRenderer.invoke('dialog:openFile', options),
  openFolderDialog: (options) => ipcRenderer.invoke('dialog:openFolder', options),
  
  // External links and file opening
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  openGuide: (onlineUrl) => ipcRenderer.invoke('help:openGuide', onlineUrl),
  openPath: (filePath) => ipcRenderer.invoke('shell:openPath', filePath),
  showItemInFolder: (filePath) => ipcRenderer.invoke('shell:showItemInFolder', filePath),
  
  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  saveBackup: (data) => ipcRenderer.invoke('fs:saveBackup', data),
  loadBackup: () => ipcRenderer.invoke('fs:loadBackup'),
  backupSave: (payload) => ipcRenderer.invoke('backup:save', payload),
  backupList: () => ipcRenderer.invoke('backup:list'),
  backupLoad: (name) => ipcRenderer.invoke('backup:load', name),
  savePoster: (data) => ipcRenderer.invoke('poster:save', data),

  // Movie library file storage
  libraryReadSync: () => ipcRenderer.sendSync('library:readSync'),
  libraryWriteSync: (data) => ipcRenderer.sendSync('library:writeSync', data),
  libraryWrite: (data) => ipcRenderer.invoke('library:write', data),
});
