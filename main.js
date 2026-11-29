const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path'), fs = require('fs');
const { createStore } = require('./store');
const license = require('./license');

if (!app.requestSingleInstanceLock()) app.quit();
let win, store, started = false;

const readPublicKey = () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'public-key.json'), 'utf8')); } catch (e) { return null; } };
const licFile = () => path.join(app.getPath('userData'), 'license.key');

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, title: 'SMV Operation Master', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile('index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-prevent-unload', e => e.preventDefault());   // data is already saved on disk, so closing is safe
}

// The program itself (data access, windows) only starts after a valid licence for THIS computer was found.
function startApp(lic) {
  if (started) return; started = true;
  const settings = path.join(app.getPath('userData'), 'settings.json');           // remembers the data folder you chose
  let dataDir = path.join(app.getPath('documents'), 'SMV Operation Master');
  try { const c = JSON.parse(fs.readFileSync(settings, 'utf8')); if (c.dataDir && fs.existsSync(c.dataDir)) dataDir = c.dataDir; } catch (e) {}
  store = createStore(dataDir, settings);
  Menu.setApplicationMenu(null);
  ipcMain.handle('license', () => lic);
  ipcMain.handle('load', () => store.load());
  ipcMain.handle('save', (e, text) => store.save(text));
  ipcMain.handle('backupAs', async (e, name, text) => {
    const r = await dialog.showSaveDialog(win, { title: 'Save backup', defaultPath: path.join(app.getPath('documents'), name), filters: [{ name: 'Backup file', extensions: ['json'] }] });
    if (r.canceled || !r.filePath) return null;
    fs.writeFileSync(r.filePath, text, 'utf8'); return r.filePath;
  });
  ipcMain.handle('pickFolder', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose the folder for automatic backups', defaultPath: app.getPath('documents'), properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    return store.setFolder(r.filePaths[0]);
  });
  ipcMain.handle('getFolder', () => store.getFolder());
  ipcMain.handle('clearFolder', () => store.setFolder(null));
  ipcMain.handle('autoBackup', (e, name, text) => store.autoBackup(name, text));
  ipcMain.handle('openData', () => shell.openPath(store.root));
  ipcMain.handle('getDataDir', () => store.root);
  ipcMain.handle('pickDataDir', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose the folder for your data', defaultPath: store.root, properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    return { dir: r.filePaths[0], hasData: store.hasData(r.filePaths[0]) };
  });
  ipcMain.handle('useDataDir', (e, dir) => store.setRoot(dir));
  createWindow();
}

function showActivation(mid, reason) {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 580, height: 620, resizable: false, title: 'Activate SMV Operation Master', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'activate-preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  w.loadFile('activate.html');
  ipcMain.handle('lic:info', () => ({ machineId: mid, reason }));
  ipcMain.handle('lic:activate', async (e, key) => {
    const r = await license.verifyLicense(key, mid, readPublicKey());
    if (!r.ok) return { ok: false, reason: r.reason };
    fs.mkdirSync(path.dirname(licFile()), { recursive: true });
    fs.writeFileSync(licFile(), String(key).trim());
    setTimeout(() => { startApp(r.payload); w.close(); }, 700);
    return { ok: true, name: r.payload.name };
  });
}

app.whenReady().then(async () => {
  const mid = license.machineId();
  let key = null; try { key = fs.readFileSync(licFile(), 'utf8'); } catch (e) {}
  const r = key ? await license.verifyLicense(key, mid, readPublicKey()) : { ok: false, reason: '' };
  if (r.ok) startApp(r.payload); else showActivation(mid, r.reason);
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
