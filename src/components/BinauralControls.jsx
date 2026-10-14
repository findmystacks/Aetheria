import React, { useState } from 'react';
import { audioEngine } from '../audio/AudioEngine';

const BRAINWAVE_STATES = [
  { id: 'delta', name: 'Delta (2 Hz)', freq: 2, icon: '🌙', desc: 'Deep sleep, healing & physical recovery' },
  { id: 'theta', name: 'Theta (6 Hz)', freq: 6, icon: '🧘', desc: 'Deep meditation, REM sleep & emotional processing' },
  { id: 'alpha', name: 'Alpha (10 Hz)', freq: 10, icon: '🧠', desc: 'Relaxed focus, calm alert state & stress reduction' },
  { id: 'beta', name: 'Beta (20 Hz)', freq: 20, icon: '⚡', desc: 'High concentration, problem solving & active focus' }
];

const SOLFEGGIO_CARRIERS = [
  { name: 'Default (216 Hz)', freq: 216 },
  { name: '432 Hz Harmonic', freq: 432 },
  { name: '528 Hz Healing', freq: 528 },
  { name: '174 Hz Grounding', freq: 174 }
];

export function BinauralControls({ isAudioStarted }) {
  const [binauralState, setBinauralState] = useState('alpha');
  const [carrierFreq, setCarrierFreq] = useState(216);
  const [beatFreq, setBeatFreq] = useState(10);
  const [volume, setVolume] = useState(0.4);
  const [isMuted, setIsMuted] = useState(false);

  const handleStateSelect = (stateObj) => {
    setBinauralState(stateObj.id);
    setBeatFreq(stateObj.freq);
    audioEngine.channels.binaural.beatFreq = stateObj.freq;
    audioEngine.updateBinauralFreqs();
  };

  const handleCarrierChange = (val) => {
    const num = parseFloat(val);
    setCarrierFreq(num);
    audioEngine.channels.binaural.carrierFreq = num;
    audioEngine.updateBinauralFreqs();
  };

  const handleBeatChange = (val) => {
    const num = parseFloat(val);
    setBeatFreq(num);
    audioEngine.channels.binaural.beatFreq = num;
    audioEngine.updateBinauralFreqs();
  };

  const handleVolumeChange = (val) => {
    const num = parseFloat(val);
    setVolume(num);
    audioEngine.setChannelVolume('binaural', num);
  };

  const handleMuteToggle = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioEngine.setChannelMute('binaural', nextMute);
  };

  const isActive = isAudioStarted && !isMuted && volume > 0;

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🧠</span> Binaural Brainwave Entrainment
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Stereo frequency difference to stimulate specific cognitive states (Use Headphones for best results)
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={handleMuteToggle}
          style={{
            borderColor: isMuted ? '#ef4444' : isActive ? 'var(--accent-cyan)' : 'var(--border-color)',
            color: isMuted ? '#ef4444' : isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
            boxShadow: isActive ? '0 0 10px var(--accent-glow)' : 'none'
          }}
        >
          {isMuted ? '🔇 Muted' : isActive ? '⚡ Binaural Active' : '🔇 Binaural Inactive'}
        </button>
      </div>

      {/* Brainwave State Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        {BRAINWAVE_STATES.map(st => {
          const isSelected = binauralState === st.id;
          return (
            <button
              key={st.id}
              type="button"
              className="glass-card"
              onClick={() => handleStateSelect(st)}
              style={{
                padding: '1rem',
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-card)',
                boxShadow: isSelected ? '0 0 15px var(--accent-glow)' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '1.3rem' }}>{st.icon}</span>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)'
                }}>
                  {st.freq} Hz
                </span>
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{st.name}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>{st.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Fine-Tuning Controls */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem',
        padding: '1rem',
        background: 'rgba(0, 0, 0, 0.2)',
        borderRadius: 'var(--radius-md)'
      }}>
        {/* Carrier Frequency Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Carrier Frequency:</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{carrierFreq} Hz</span>
          </div>
          <input
            type="range"
            min="100"
            max="600"
            step="1"
            value={carrierFreq}
            onChange={(e) => handleCarrierChange(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            {SOLFEGGIO_CARRIERS.map(sol => (
              <button
                key={sol.freq}
                type="button"
                className="btn-secondary"
                onClick={() => handleCarrierChange(sol.freq)}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem' }}
              >
                {sol.name}
              </button>
            ))}
          </div>
        </div>

        {/* Beat Frequency Fine Adjust */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Beat Difference Freq:</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>{beatFreq} Hz</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="30"
            step="0.5"
            value={beatFreq}
            onChange={(e) => handleBeatChange(e.target.value)}
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>
            Left Ear: {carrierFreq} Hz | Right Ear: {Math.round((carrierFreq + beatFreq) * 10) / 10} Hz
          </p>
        </div>

        {/* Binaural Volume Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Binaural Volume:</span>
            <span style={{ fontWeight: 600 }}>{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => handleVolumeChange(e.target.value)}
            disabled={isMuted}
          />
        </div>
      </div>
    </div>
  );
}
