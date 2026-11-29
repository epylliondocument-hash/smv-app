const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('lic', {
  info: () => ipcRenderer.invoke('lic:info'),
  activate: key => ipcRenderer.invoke('lic:activate', key)
});
