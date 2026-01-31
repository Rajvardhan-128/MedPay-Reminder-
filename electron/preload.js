const { contextBridge, ipcRenderer } = require('electron');

/**
 * Electron Preload Script
 * Exposes safe APIs to renderer process
 */

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  
  // App info
  getVersion: () => {
    return process.versions;
  },

  // Future: Add IPC communication methods here
  // Example:
  // send: (channel, data) => {
  //   ipcRenderer.send(channel, data);
  // },
  // receive: (channel, func) => {
  //   ipcRenderer.on(channel, (event, ...args) => func(...args));
  // }
});

// Log that preload script loaded
console.log('Electron preload script loaded');
