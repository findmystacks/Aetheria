import React, { useState, useEffect } from 'react';
import { audioEngine } from './audio/AudioEngine';
import { Header } from './components/Header';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import { PresetBar } from './components/PresetBar';
import { MixerBoard } from './components/MixerBoard';
import { BinauralControls } from './components/BinauralControls';
import { TimerPanel } from './components/TimerPanel';
import './App.css';

export function App() {
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTheme, setActiveTheme] = useState('aurora');
  const [visualizerMode, setVisualizerMode] = useState('nebula');
  const [activePreset, setActivePreset] = useState('zen');
  const [isZenMode, setIsZenMode] = useState(false);

  // Sync theme attribute to <body> element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  const handleStartAudio = async () => {
    if (!isAudioStarted) {
      await audioEngine.init();
      setIsAudioStarted(true);
      setIsPlaying(true);
    } else {
      audioEngine.togglePlay();
      setIsPlaying(audioEngine.isPlaying);
    }
  };

  return (
    <div className="app-container">
      {/* Dynamic Background Audio Visualizer */}
      <VisualizerCanvas mode={visualizerMode} activeTheme={activeTheme} />

      {/* Background Ambient Glow Orbs */}
      <div className="ambient-orb orb-1 animate-pulse-glow" />
      <div className="ambient-orb orb-2 animate-pulse-glow" />

      {/* Main Studio Interface */}
      {!isZenMode ? (
        <div className="studio-content">
          <Header
            isAudioStarted={isAudioStarted}
            isPlaying={isPlaying}
            onTogglePlay={handleStartAudio}
            activeTheme={activeTheme}
            setActiveTheme={setActiveTheme}
            visualizerMode={visualizerMode}
            setVisualizerMode={setVisualizerMode}
            isZenMode={isZenMode}
            setIsZenMode={setIsZenMode}
          />

          <main className="main-viewport">
            {/* Quick Presets */}
            <PresetBar
              activePreset={activePreset}
              setActivePreset={setActivePreset}
              isAudioStarted={isAudioStarted}
              startAudio={handleStartAudio}
            />

            {/* Mixer & Audio Controls */}
            <MixerBoard isAudioStarted={isAudioStarted} />

            {/* Brainwave Entrainment & Binaural Beats */}
            <BinauralControls isAudioStarted={isAudioStarted} />

            {/* Focus & Meditation Timer */}
            <TimerPanel />
          </main>

          <footer className="app-footer">
            <p>Aetheria Ambient Studio • Procedural Web Audio Engine • Headphone Recommended</p>
          </footer>
        </div>
      ) : (
        /* Fullscreen Distraction-Free Zen Mode */
        <div className="zen-overlay">
          <button
            type="button"
            className="btn-secondary exit-zen-btn"
            onClick={() => setIsZenMode(false)}
          >
            ✕ Exit Zen Mode
          </button>

          <div className="zen-center-info animate-float">
            <h1 className="gradient-text" style={{ fontSize: '3rem', fontWeight: 800 }}>
              AETHERIA
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Deep Focus & Meditation
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={handleStartAudio}
              style={{ marginTop: '1.5rem', padding: '0.8rem 2rem' }}
            >
              {isPlaying ? 'Pause Audio' : 'Resume Audio'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
