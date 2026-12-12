const { app, BrowserWindow, Menu, ipcMain, shell, clipboard, nativeImage } = require('electron');
const path = require('path');
const mac = process.platform === 'darwin';

function createWindow() {
  const win = new BrowserWindow({
    width: 1100, height: 720, minWidth: 700, minHeight: 450,
    title: 'EXPLOR', icon: path.join(__dirname, 'build/icon.png'), backgroundColor: '#0c0d15', frame: false,
    titleBarStyle: mac ? 'hidden' : 'default',
    trafficLightPosition: { x: 18, y: 20 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true }
  });
  win.loadFile('index.html');
}

// Los enlaces que piden ventana nueva se abren en una pestaña
app.on('web-contents-created', (_e, contents) => {
  if (contents.getType() !== 'webview') return;
  contents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) contents.hostWebContents.send('cmd', 'open', url);
    return { action: 'deny' };
  });
});

ipcMain.on('win', (e, action) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (action === 'close') w.close();
  if (action === 'min') w.minimize();
  if (action === 'max') w.isMaximized() ? w.unmaximize() : w.maximize();
  if (action === 'new') createWindow();
  if (action === 'downloads') shell.openPath(app.getPath('downloads'));
});
ipcMain.on('icon', (e, url) => {
  if (!mac) BrowserWindow.fromWebContents(e.sender).setIcon(nativeImage.createFromDataURL(url));
});
ipcMain.on('copy', (_e, text) => clipboard.writeText(text));

app.whenReady().then(() => {
  const cmd = (name, accelerator) => ({
    label: name, accelerator,
    click: (_i, w) => w && w.webContents.send('cmd', name)
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { role: 'editMenu' },
    { label: 'Navegación', submenu: [
      cmd('nueva', 'CmdOrCtrl+T'), cmd('cerrar', 'CmdOrCtrl+W'),
      cmd('recargar', 'CmdOrCtrl+R'), cmd('direccion', 'CmdOrCtrl+L')
    ] }
  ]));
  createWindow();
  app.on('activate', () => BrowserWindow.getAllWindows().length || createWindow());
});
app.on('window-all-closed', () => mac || app.quit());
