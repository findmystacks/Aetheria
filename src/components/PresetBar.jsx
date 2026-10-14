import React from 'react';
import { audioEngine } from '../audio/AudioEngine';

const PRESETS = [
  {
    id: 'zen',
    name: 'Zen Garden',
    icon: '🧘',
    desc: 'Soft rain, ambient chimes & alpha brainwaves',
    config: {
      rain: { volume: 0.35, mute: false },
      ocean: { volume: 0, mute: true },
      wind: { volume: 0.15, mute: false },
      fire: { volume: 0, mute: true },
      drone: { volume: 0.2, mute: false },
      chimes: { volume: 0.45, mute: false },
      binaural: { volume: 0.35, mute: false, carrierFreq: 216, beatFreq: 10 }
    }
  },
  {
    id: 'space',
    name: 'Space Odyssey',
    icon: '🚀',
    desc: 'Deep warm synth drone & delta waves',
    config: {
      rain: { volume: 0, mute: true },
      ocean: { volume: 0, mute: true },
      wind: { volume: 0.25, mute: false },
      fire: { volume: 0, mute: true },
      drone: { volume: 0.5, mute: false },
      chimes: { volume: 0.15, mute: false },
      binaural: { volume: 0.45, mute: false, carrierFreq: 174, beatFreq: 2 }
    }
  },
  {
    id: 'storm',
    name: 'Midnight Storm',
    icon: '🌧️',
    desc: 'Heavy rain, sea tides & cozy crackling fire',
    config: {
      rain: { volume: 0.65, mute: false },
      ocean: { volume: 0.4, mute: false },
      wind: { volume: 0.3, mute: false },
      fire: { volume: 0.35, mute: false },
      drone: { volume: 0, mute: true },
      chimes: { volume: 0, mute: true },
      binaural: { volume: 0.2, mute: false, carrierFreq: 216, beatFreq: 6 }
    }
  },
  {
    id: 'forest',
    name: 'Enchanted Forest',
    icon: '🌲',
    desc: 'Pine wind, warm crackle & silver chimes',
    config: {
      rain: { volume: 0.15, mute: false },
      ocean: { volume: 0, mute: true },
      wind: { volume: 0.45, mute: false },
      fire: { volume: 0.35, mute: false },
      drone: { volume: 0.1, mute: false },
      chimes: { volume: 0.4, mute: false },
      binaural: { volume: 0.25, mute: false, carrierFreq: 432, beatFreq: 10 }
    }
  },
  {
    id: 'flow',
    name: 'Flow State Focus',
    icon: '⚡',
    desc: 'High-concentration beta beats & focus drone',
    config: {
      rain: { volume: 0.2, mute: false },
      ocean: { volume: 0, mute: true },
      wind: { volume: 0.1, mute: false },
      fire: { volume: 0, mute: true },
      drone: { volume: 0.35, mute: false },
      chimes: { volume: 0.15, mute: false },
      binaural: { volume: 0.55, mute: false, carrierFreq: 216, beatFreq: 20 }
    }
  }
];

export function PresetBar({ activePreset, setActivePreset, isAudioStarted, startAudio }) {
  const handleApplyPreset = (preset) => {
    setActivePreset(preset.id);
    audioEngine.loadPreset(preset.config);
    if (!isAudioStarted) {
      startAudio();
    }
  };

  return (
    <div style={{ marginTop: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          ✨ Soundscape Presets
        </h3>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '0.75rem'
      }}>
        {PRESETS.map(p => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className="glass-card"
              onClick={() => handleApplyPreset(p)}
              style={{
                padding: '0.85rem',
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                background: isSelected ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(236, 72, 153, 0.15))' : 'var(--bg-card)',
                boxShadow: isSelected ? '0 0 15px var(--accent-glow)' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '1.2rem' }}>{p.icon}</span>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{p.name}</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
