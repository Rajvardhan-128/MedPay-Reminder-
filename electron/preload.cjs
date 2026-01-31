const { contextBridge } = require('electron');

/**
 * Electron Preload Script (CommonJS)
 * Exposes safe APIs to renderer process
 */
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  getVersion: () => {
    return process.versions;
  }
});

console.log('Electron preload (CJS) loaded');
