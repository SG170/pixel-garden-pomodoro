# 🌱 GARDEN.EXE — Pixel Pomodoro (Electron Desktop App)

A pixel-art garden Pomodoro timer that runs as a real desktop app with a
**minimize-to-widget** mode — shrinks to a tiny 300×72px floating pill that
stays on top of all your other windows while you work.

---

## 📁 Folder Structure

```
pixel-garden-pomodoro/
├── electron/
│   ├── main.js        ← Electron main process (window management)
│   └── preload.js     ← Secure IPC bridge to React
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── PixelGarden.js    ← Canvas pixel art garden animation
│   │   ├── WidgetBar.js      ← Mini floating widget canvas
│   │   └── WidgetBar.css
│   ├── App.js          ← All screens + widget logic
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

---

## 🚀 Quick Start (Dev Mode)

### Step 1 — Install Node.js
Download from https://nodejs.org (v18 or newer recommended)

Verify:
```bash
node -v    # should show v18+
npm -v
```

### Step 2 — Open in VSCode
```
File → Open Folder → select pixel-garden-pomodoro
```

### Step 3 — Install all packages
Open the terminal (Ctrl + `) and run:
```bash
npm install
```
This downloads React + Electron + build tools (~200MB, takes 1-2 min).

### Step 4 — Run in dev mode

**Mac / Linux:**
```bash
npm run dev
```

**Windows:**
```bash
npm run dev:win
```

This starts React on localhost:3000, waits for it, then opens the Electron
window automatically. You'll see the GARDEN.EXE pixel window appear on screen!

---

## ⊟ How the Widget Mode Works

| Action | Result |
|--------|--------|
| Click the **yellow ⊟ MINI button** in the timer screen | Shrinks to 300×72px pill, docks to bottom-right, stays on top of ALL windows |
| Click **▲** on the pill or double-click it | Restores full window |
| Drag the pill | Move it anywhere on screen |
| Yellow dot on pill | Timer is running |
| Grey dot on pill | Timer is paused |

The mini widget shows:
- Pixel tomato icon
- Current time (MM:SS)
- Progress bar
- Running/paused indicator

---

## 📦 Build a Standalone .exe / .app (optional)

To create an installer you can share:

**Windows (.exe installer):**
```bash
npm run package:win
```
Output: `dist/Garden Pomodoro Setup.exe`

**Mac (.dmg):**
```bash
npm run package:mac
```
Output: `dist/Garden Pomodoro.dmg`

**Linux (.AppImage):**
```bash
npm run package:linux
```

---

## 🎮 App Screens

| Screen | Description |
|--------|-------------|
| START  | Loading bar + big green START button, pixel arrow cursors |
| SETUP  | Adjust focus (1-90 min) and break (1-30 min) with ◀ ▶ |
| TIMER  | Animated garden bg, countdown, pause/resume, ⊟ MINI button |
| DONE   | Random keep-up message, sparkles, options for break / again |

---

## 🔧 Troubleshooting

**"electron: command not found"** → run `npm install` first

**White screen on Electron window** → wait for React to compile (watch terminal),
or re-run `npm run dev`

**Port 3000 in use** → kill the process or set `PORT=3001 npm run dev`
(also update the URL in `electron/main.js`)

**Windows: npm run dev doesn't work** → use `npm run dev:win` instead
