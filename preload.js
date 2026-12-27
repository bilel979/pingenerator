const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  saveFile: (name, buf) => ipcRenderer.invoke('save-file', name, buf),
  saveFolder: (files) => ipcRenderer.invoke('save-folder', files),
  saveText: (name, text) => ipcRenderer.invoke('save-text', name, text),
  appReady: () => ipcRenderer.send('app-ready'),
  wpPosts: (site, page, search) => ipcRenderer.invoke('wp-posts', site, page, search),
  wpPostImages: (site, id) => ipcRenderer.invoke('wp-post-images', site, id),
  wpDownload: (url, fallback, site) => ipcRenderer.invoke('wp-download', url, fallback, site),
  aiTitles: (cfg) => ipcRenderer.invoke('ai-titles', cfg),
  amzOpen: (url) => ipcRenderer.invoke('amz-open', url),
  amzGrab: () => ipcRenderer.invoke('amz-grab'),
  amzScan: (url) => ipcRenderer.invoke('amz-scan', url),
  amzClose: () => ipcRenderer.invoke('amz-close')
});
