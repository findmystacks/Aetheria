import React, { useState } from 'react';
import { audioEngine } from '../audio/AudioEngine';

const SOUND_CHANNELS = [
  { id: 'rain', name: 'Rain & Thunder', icon: '🌧️', desc: 'Soothing rain drops and subtle distant thunder bursts' },
  { id: 'ocean', name: 'Ocean Tides', icon: '🌊', desc: 'Rhythmic sea waves rolling onto sandy shores' },
  { id: 'wind', name: 'Forest Wind', icon: '🌲', desc: 'Gentle breeze whistling through tall pines' },
  { id: 'fire', name: 'Cozy Fireplace', icon: '🔥', desc: 'Warm crackling embers and glowing logs' },
  { id: 'drone', name: 'Harmonic Drone', icon: '🧘', desc: 'Deep warm ambient synth pads tuned to pentatonic scale' },
  { id: 'chimes', name: 'Zen Chimes', icon: '🔔', desc: 'Algorithmic metallic bells firing softly in space' }
];

export function MixerBoard({ isAudioStarted }) {
  const [volumes, setVolumes] = useState({
    rain: 0.3,
    ocean: 0.3,
    wind: 0.2,
    fire: 0.2,
    drone: 0.25,
    chimes: 0.35
  });

  const [mutes, setMutes] = useState({
    rain: false,
    ocean: false,
    wind: false,
    fire: false,
    drone: false,
    chimes: false
  });

  const handleVolumeChange = (id, newVol) => {
    const val = parseFloat(newVol);
    setVolumes(prev => ({ ...prev, [id]: val }));
    audioEngine.setChannelVolume(id, val);
  };

  const handleMuteToggle = (id) => {
    const nextMute = !mutes[id];
    setMutes(prev => ({ ...prev, [id]: nextMute }));
    audioEngine.setChannelMute(id, nextMute);
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🎛️</span> Ambient Sound Mixer
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Mix and blend custom atmospheric textures in real time
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '1.25rem'
      }}>
        {SOUND_CHANNELS.map(ch => {
          const isMuted = mutes[ch.id];
          const currentVol = volumes[ch.id];
          const isActive = isAudioStarted && !isMuted && currentVol > 0;

          return (
            <div 
              key={ch.id} 
              className="glass-card"
              style={{
                padding: '1.2rem',
                position: 'relative',
                overflow: 'hidden',
                borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-color)',
                boxShadow: isActive ? '0 0 15px var(--accent-glow)' : 'none'
              }}
            >
              {/* Channel Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>{ch.icon}</span>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{ch.name}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {isActive ? `${Math.round(currentVol * 100)}% Volume` : isMuted ? 'Muted' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className={`btn-icon ${isMuted ? 'muted' : ''}`}
                  onClick={() => handleMuteToggle(ch.id)}
                  title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                  style={{
                    width: '34px',
                    height: '34px',
                    fontSize: '0.9rem',
                    background: isMuted ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                    borderColor: isMuted ? 'rgba(239, 68, 68, 0.4)' : 'var(--border-color)',
                    color: isMuted ? '#ef4444' : 'var(--text-primary)'
                  }}
                >
                  {isMuted ? '🔇' : '🔊'}
                </button>
              </div>

              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem', minHeight: '2.2em' }}>
                {ch.desc}
              </p>

              {/* Volume Slider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={currentVol}
                  onChange={(e) => handleVolumeChange(ch.id, e.target.value)}
                  disabled={isMuted}
                  style={{ flex: 1, opacity: isMuted ? 0.4 : 1 }}
                />
              </div>

              {/* Active Audio Pulse Line */}
              {isActive && (
                <div 
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    height: '3px',
                    width: '100%',
                    background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-primary), var(--accent-secondary))',
                    animation: 'pulseGlow 2s infinite ease-in-out'
                  }} 
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
