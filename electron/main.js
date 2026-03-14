const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

// Full app window size
const FULL_W = 660;
const FULL_H = 520;

// Mini widget size
const MINI_W = 300;
const MINI_H = 72;

let mainWindow = null;
let isWidget = false;
let savedPos = null; // remember full-mode position

function createWindow() {
  const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: FULL_W,
    height: FULL_H,
    x: Math.floor((sw - FULL_W) / 2),
    y: Math.floor((sh - FULL_H) / 2),
    frame: false,           // no OS title bar — we draw our own
    transparent: true,      // allow rounded/custom shape
    resizable: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  const url = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(url);

  // Open DevTools in dev mode
  if (isDev) mainWindow.webContents.openDevTools({ mode: 'detach' });

  mainWindow.on('closed', () => { mainWindow = null; });
}

/* ── IPC handlers called from React ── */

// Minimise to widget pill
ipcMain.on('minimize-to-widget', () => {
  if (!mainWindow) return;
  isWidget = true;
  savedPos = mainWindow.getPosition();

  const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;
  const wx = sw - MINI_W - 20;
  const wy = sh - MINI_H - 20;

  mainWindow.setSize(MINI_W, MINI_H, true);
  mainWindow.setPosition(wx, wy, true);
  mainWindow.setAlwaysOnTop(true, 'floating');
  mainWindow.setSkipTaskbar(true);
  mainWindow.webContents.send('mode-changed', 'widget');
});

// Restore to full app
ipcMain.on('restore-to-full', () => {
  if (!mainWindow) return;
  isWidget = false;

  mainWindow.setAlwaysOnTop(false);
  mainWindow.setSkipTaskbar(false);
  mainWindow.setSize(FULL_W, FULL_H, true);

  if (savedPos) {
    mainWindow.setPosition(savedPos[0], savedPos[1], true);
  } else {
    const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;
    mainWindow.setPosition(
      Math.floor((sw - FULL_W) / 2),
      Math.floor((sh - FULL_H) / 2),
      true
    );
  }
  mainWindow.webContents.send('mode-changed', 'full');
});

// Drag the frameless window
ipcMain.on('start-drag', () => {
  // handled via CSS -webkit-app-region in renderer
});

// Close app
ipcMain.on('close-app', () => {
  app.quit();
});

// Move widget (drag from widget bar)
ipcMain.on('move-window', (_, { dx, dy }) => {
  if (!mainWindow) return;
  const [x, y] = mainWindow.getPosition();
  mainWindow.setPosition(x + dx, y + dy);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
