import React, { useState, useEffect } from 'react';
import { audioEngine } from '../audio/AudioEngine';

export function TimerPanel() {
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [customInput, setCustomInput] = useState('25');

  useEffect(() => {
    let interval = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => {
          const next = prev - 1;
          // Smooth volume fade-out during last 20 seconds
          if (next <= 20 && next > 0) {
            audioEngine.setMasterVolume(next / 20 * 0.8);
          }
          if (next === 0) {
            setIsRunning(false);
            audioEngine.setMasterVolume(0);
            // Play gentle completion chime
            setTimeout(() => audioEngine.setMasterVolume(0.8), 2000);
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const handleStartTimer = (mins) => {
    const totalSecs = parseInt(mins, 10) * 60;
    if (isNaN(totalSecs) || totalSecs <= 0) return;
    setSecondsLeft(totalSecs);
    setIsRunning(true);
    audioEngine.setMasterVolume(0.8);
  };

  const handleTogglePause = () => {
    setIsRunning(prev => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(null);
    audioEngine.setMasterVolume(0.8);
  };

  const formatTime = (secs) => {
    if (secs === null) return '25:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', marginTop: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.4rem' }}>⏱️</span>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Focus & Meditation Timer</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Auto fade-out audio when timer ends</p>
          </div>
        </div>

        {/* Countdown Display & Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            fontSize: '1.75rem',
            fontFamily: 'var(--font-heading)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            color: isRunning ? 'var(--accent-cyan)' : 'var(--text-primary)'
          }}>
            {formatTime(secondsLeft)}
          </div>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {secondsLeft !== null && (
              <>
                <button type="button" className="btn-secondary" onClick={handleTogglePause}>
                  {isRunning ? 'Pause' : 'Resume'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleReset}>
                  Reset
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick Select Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Presets:</span>
        {['15', '25', '45', '60'].map(mins => (
          <button
            key={mins}
            type="button"
            className="btn-secondary"
            onClick={() => handleStartTimer(mins)}
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
          >
            {mins} min
          </button>
        ))}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto' }}>
          <input
            type="number"
            min="1"
            max="180"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            style={{
              width: '60px',
              padding: '0.35rem 0.5rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              background: 'rgba(0, 0, 0, 0.3)',
              color: '#fff',
              fontSize: '0.8rem'
            }}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleStartTimer(customInput)}
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
          >
            Start Custom
          </button>
        </div>
      </div>
    </div>
  );
}
