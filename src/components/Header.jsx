import React from 'react';
import { VISUALIZER_MODES, THEMES } from '../constants';

export function Header({
  isAudioStarted,
  isPlaying,
  onTogglePlay,
  activeTheme,
  setActiveTheme,
  visualizerMode,
  setVisualizerMode,
  isZenMode,
  setIsZenMode
}) {
  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justify: 'space-between',
      padding: '1rem 1.5rem',
      position: 'relative',
      zIndex: 10
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: 'var(--radius-full)',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          fontSize: '1.25rem',
          boxShadow: '0 0 20px var(--accent-glow)'
        }}>
          ✨
        </div>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>
            AETHERIA
          </h1>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
            AMBIENT SOUNDSCAPE & VISUALIZER STUDIO
          </p>
        </div>
      </div>

      {/* Center Controls: Master Play Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          type="button"
          className="btn-primary"
          onClick={onTogglePlay}
          style={{
            padding: '0.65rem 1.6rem',
            fontSize: '0.95rem'
          }}
        >
          <span>{isPlaying ? '⏸️' : '▶️'}</span>
          <span>{!isAudioStarted ? 'Start Soundscape' : isPlaying ? 'Pause Audio' : 'Resume Audio'}</span>
        </button>
      </div>

      {/* Right Controls: Theme & Visualizer Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Visualizer Mode Selector */}
        <select
          value={visualizerMode}
          onChange={(e) => setVisualizerMode(e.target.value)}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          {VISUALIZER_MODES.map(v => (
            <option key={v.id} value={v.id} style={{ background: '#121420', color: '#fff' }}>
              {v.icon} {v.name}
            </option>
          ))}
        </select>

        {/* Theme Picker */}
        <div style={{ display: 'flex', gap: '0.35rem', background: 'rgba(0,0,0,0.3)', padding: '0.3rem', borderRadius: 'var(--radius-full)' }}>
          {THEMES.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTheme(t.id)}
              title={t.name}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: t.color,
                border: activeTheme === t.id ? '2px solid #fff' : 'none',
                transform: activeTheme === t.id ? 'scale(1.25)' : 'scale(1)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            />
          ))}
        </div>

        {/* Zen Mode Toggle */}
        <button
          type="button"
          className="btn-icon"
          onClick={() => setIsZenMode(!isZenMode)}
          title="Toggle Fullscreen Zen Visualizer Mode"
        >
          {isZenMode ? '✕' : '📺'}
        </button>
      </div>
    </header>
  );
}
