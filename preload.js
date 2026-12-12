const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('explor', {
  mac: process.platform === 'darwin',
  win: a => ipcRenderer.send('win', a),
  copy: t => ipcRenderer.send('copy', t),
  icon: u => ipcRenderer.send('icon', u),
  onCmd: f => ipcRenderer.on('cmd', (_e, name, arg) => f(name, arg))
});
