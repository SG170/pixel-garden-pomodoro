const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // React → Main
  minimizeToWidget: () => ipcRenderer.send('minimize-to-widget'),
  restoreToFull:    () => ipcRenderer.send('restore-to-full'),
  closeApp:         () => ipcRenderer.send('close-app'),
  moveWindow:       (dx, dy) => ipcRenderer.send('move-window', { dx, dy }),

  // Main → React  (subscribe to mode changes)
  onModeChanged: (callback) => {
    ipcRenderer.on('mode-changed', (_, mode) => callback(mode));
    // return cleanup fn
    return () => ipcRenderer.removeAllListeners('mode-changed');
  },
});
