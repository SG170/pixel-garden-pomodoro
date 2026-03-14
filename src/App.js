import React, { useState, useEffect, useRef, useCallback } from 'react';
import PixelGarden from './components/PixelGarden';
import WidgetBar from './components/WidgetBar';
import './App.css';

const MODES = { focus: 25*60, short: 5*60, long: 15*60 };

const KEEP_UP_MSGS = [
  "GREAT WORK!\nYOUR GARDEN\nIS THRIVING!",
  "YOU DID IT!\nTHE FLOWERS\nARE DANCING!",
  "WELL DONE!\nEVEN THE BEES\nARE PROUD!",
  "AMAZING!\nYOU WATERED\nYOUR FOCUS!",
  "SUPERSTAR!\nTIME TO\nSMELL ROSES!",
];

function pad(n) { return String(n).padStart(2, '0'); }
const isElectron = !!window.electronAPI;

export default function App() {
  const [screen,    setScreen]    = useState('start');
  const [focus,     setFocus]     = useState(25);
  const [breakT,    setBreakT]    = useState(5);
  const [isBreak,   setIsBreak]   = useState(false);
  const [secs,      setSecs]      = useState(25 * 60);
  const [running,   setRunning]   = useState(false);
  const [sessions,  setSessions]  = useState(0);
  const [isWidget,  setIsWidget]  = useState(false);
  const [showDialog,setShowDialog]= useState(false);
  const [loadingPct,setLoadingPct]= useState(0);
  const [msg]  = useState(() => KEEP_UP_MSGS[Math.floor(Math.random() * KEEP_UP_MSGS.length)]);
  const intervalRef = useRef(null);

  /* ── Electron mode-change listener ── */
  useEffect(() => {
    if (!isElectron) return;
    const cleanup = window.electronAPI.onModeChanged((mode) => {
      setIsWidget(mode === 'widget');
    });
    return cleanup;
  }, []);

  /* ── Loading bar ── */
  useEffect(() => {
    if (screen !== 'start') return;
    setLoadingPct(0);
    const t = setInterval(() => {
      setLoadingPct(p => {
        if (p >= 100) { clearInterval(t); return 100; }
        return Math.min(100, p + Math.floor(Math.random() * 8) + 2);
      });
    }, 120);
    return () => clearInterval(t);
  }, [screen]);

  /* ── Timer tick ── */
  const tick = useCallback(() => {
    setSecs(s => {
      if (s <= 1) {
        clearInterval(intervalRef.current);
        setRunning(false);
        if (!isBreak) {
          setSessions(n => n + 1);
          setScreen('done');
        } else {
          setIsBreak(false);
          setSecs(focus * 60);
          setScreen('timer');
        }
        return 0;
      }
      return s - 1;
    });
  }, [isBreak, focus]);

  useEffect(() => {
    if (running) intervalRef.current = setInterval(tick, 1000);
    else clearInterval(intervalRef.current);
    return () => clearInterval(intervalRef.current);
  }, [running, tick]);

  /* ── Handlers ── */
  const handleStart      = () => { setLoadingPct(0); setScreen('setup'); };
  const handleLaunch     = () => { setSecs(focus*60); setIsBreak(false); setRunning(true); setScreen('timer'); };
  const handlePauseResume= () => setRunning(r => !r);
  const handleReset      = () => { setRunning(false); setSecs((isBreak ? breakT : focus) * 60); };
  const handleNextSession= () => { setIsBreak(true); setSecs(breakT*60); setRunning(true); setScreen('timer'); };
  const handleNewSession = () => { setSecs(focus*60); setIsBreak(false); setRunning(false); setScreen('timer'); };

  /* ── Electron widget toggle ── */
  const handleMinimize = () => {
    if (isElectron) window.electronAPI.minimizeToWidget();
    else setIsWidget(true);
  };
  const handleExpand = () => {
    if (isElectron) window.electronAPI.restoreToFull();
    else setIsWidget(false);
  };
  const handleClose = () => {
    if (isElectron) window.electronAPI.closeApp();
  };

  const totalSecs = (isBreak ? breakT : focus) * 60;
  const pct  = Math.round((secs / totalSecs) * 100);
  const mins = Math.floor(secs / 60);
  const sec  = secs % 60;

  /* ── Widget mode renders a tiny pill ── */
  if (isWidget) {
    return (
      <div style={{ background: 'transparent', width: 300, height: 72 }}>
        <WidgetBar
          secs={secs}
          total={totalSecs}
          running={running}
          onExpand={handleExpand}
        />
      </div>
    );
  }

  /* ── Shared window chrome ── */
  const WinChrome = ({ title, onClose }) => (
    <div className="win-chrome" style={{ WebkitAppRegion: 'drag' }}>
      <span className="win-title">{title}</span>
      <div className="win-btns" style={{ WebkitAppRegion: 'no-drag' }}>
        <div className="win-btn wmin" onClick={handleMinimize} title="Minimize to widget" />
        <div className="win-btn wmax" title="Maximize" />
        <div className="win-btn wcls" onClick={onClose || handleClose} title="Close" />
      </div>
    </div>
  );

  /* ════════════════════════════════════════
     SCREENS
  ════════════════════════════════════════ */

  if (screen === 'start') return (
    <div className="screen-wrap">
      <div className="app-window">
        <PixelGarden phase="start" />
        <WinChrome title="GARDEN.EXE" />
        <div className="start-overlay">
          <div className="loading-bar-wrap">
            <div className="loading-bar-track">
              <div className="loading-bar-fill" style={{ width: Math.min(loadingPct,100)+'%' }} />
            </div>
            <div className="loading-label">LOADING... {Math.min(loadingPct,100)}%</div>
          </div>
          <button className="px-btn btn-start-big" onClick={handleStart}>START</button>
          <div className="subtitle">PIXEL GARDEN POMODORO</div>
          <div className="corner-arrows">
            <div className="arrow-cursor a1">▲</div>
            <div className="arrow-cursor a2">▲</div>
            <div className="arrow-cursor a3">▲</div>
          </div>
        </div>
      </div>
    </div>
  );

  if (screen === 'setup') return (
    <div className="screen-wrap">
      <div className="app-window">
        <PixelGarden phase="start" />
        <WinChrome title="SET_TIMER.EXE" onClose={() => setScreen('start')} />
        <div className="setup-overlay">
          <div className="setup-box">
            <div className="setup-title">⚙ CONFIGURE TIMER</div>
            <div className="setup-row">
              <span className="setup-label">FOCUS</span>
              <div className="stepper">
                <button className="step-btn" onClick={() => setFocus(f => Math.max(1,f-1))}>◀</button>
                <span className="step-val">{pad(focus)} MIN</span>
                <button className="step-btn" onClick={() => setFocus(f => Math.min(90,f+1))}>▶</button>
              </div>
            </div>
            <div className="setup-row">
              <span className="setup-label">BREAK</span>
              <div className="stepper">
                <button className="step-btn" onClick={() => setBreakT(f => Math.max(1,f-1))}>◀</button>
                <span className="step-val">{pad(breakT)} MIN</span>
                <button className="step-btn" onClick={() => setBreakT(f => Math.min(30,f+1))}>▶</button>
              </div>
            </div>
            <div className="setup-buttons">
              <button className="px-btn btn-back" onClick={() => setScreen('start')}>← BACK</button>
              <button className="px-btn btn-go"   onClick={handleLaunch}>PLANT! →</button>
            </div>
          </div>
          <div className="setup-hearts">
            <span className="heart h1">♥</span>
            <span className="heart h2">♥</span>
            <span className="heart h3">♥</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (screen === 'timer') return (
    <div className="screen-wrap">
      <div className="app-window">
        <PixelGarden phase="running" />
        <WinChrome title={isBreak ? 'BREAK.EXE' : 'FOCUS.EXE'} onClose={() => setShowDialog(true)} />
        <div className="timer-overlay">
          <div className="timer-box">
            <div className="timer-mode-label">{isBreak ? '☕ BREAK TIME' : '🌱 FOCUS TIME'}</div>
            <div className={`timer-digits ${isBreak ? 'break-digits' : ''}`}>
              {pad(mins)}<span className="colon-blink">:</span>{pad(sec)}
            </div>
            <div className="px-progress-track">
              <div className="px-progress-fill" style={{ width: pct+'%' }} />
              {[...Array(10)].map((_,i) => (
                <div key={i} className="progress-notch" style={{ left: (i*10)+'%' }} />
              ))}
            </div>
            <div className="pct-label">{pct}%</div>
            <div className="timer-controls">
              <button className="px-btn btn-rst"                        onClick={handleReset}>⟳ RST</button>
              <button className={`px-btn ${running?'btn-pause':'btn-resume'}`} onClick={handlePauseResume}>
                {running ? '⏸ PAUSE' : '▶ GO!'}
              </button>
              <button className="px-btn btn-widget" onClick={handleMinimize} title="Shrink to widget">⊟ MINI</button>
            </div>
            <div className="session-dots">
              {[1,2,3,4].map(i => (
                <div key={i} className={`sdot ${i<=sessions?'done':''}`} />
              ))}
            </div>
          </div>
        </div>

        {showDialog && (
          <div className="dialog-overlay">
            <div className="dialog-box">
              <div className="dialog-title">⚠ WARNING</div>
              <div className="dialog-body">QUIT SESSION?</div>
              <div className="dialog-btns">
                <button className="dlg-btn yes" onClick={() => { setRunning(false); setScreen('start'); setShowDialog(false); }}>YES</button>
                <button className="dlg-btn no"  onClick={() => setShowDialog(false)}>NO</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (screen === 'done') return (
    <div className="screen-wrap">
      <div className="app-window">
        <PixelGarden phase="done" />
        <WinChrome title="CONGRATS.EXE" />
        <div className="done-overlay">
          <div className="done-box">
            <div className="done-stars">✦ ✦ ✦</div>
            <div className="done-msg">
              {msg.split('\n').map((line,i) => <div key={i}>{line}</div>)}
            </div>
            <div className="done-tomato">🍅</div>
            <div className="session-count">SESSION #{sessions} COMPLETE!</div>
            <div className="done-buttons">
              <button className="px-btn btn-break"     onClick={handleNextSession}>☕ BREAK</button>
              <button className="px-btn btn-again"     onClick={handleNewSession}>▶ AGAIN</button>
              <button className="px-btn btn-back-home" onClick={() => setScreen('start')}>⌂ HOME</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return null;
}
