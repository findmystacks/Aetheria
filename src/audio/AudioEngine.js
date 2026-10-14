/**
 * Aetheria Web Audio API Engine
 * High-performance, fully procedural synth & ambient audio generator
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.isInitialized = false;
    this.isPlaying = false;

    // Active sound generators
    this.channels = {
      rain: { volume: 0.3, mute: false, pan: 0, node: null, gainNode: null, panNode: null },
      ocean: { volume: 0.3, mute: false, pan: 0, node: null, gainNode: null, panNode: null },
      wind: { volume: 0.2, mute: false, pan: 0, node: null, gainNode: null, panNode: null },
      fire: { volume: 0.2, mute: false, pan: 0, node: null, gainNode: null, panNode: null },
      binaural: { 
        volume: 0.4, 
        mute: false, 
        pan: 0, 
        carrierFreq: 216, 
        beatFreq: 10, // Alpha wave default
        leftOsc: null, 
        rightOsc: null, 
        gainNode: null 
      },
      drone: { volume: 0.25, mute: false, pan: 0, nodes: [], gainNode: null },
      chimes: { volume: 0.35, mute: false, pan: 0, timerId: null, gainNode: null }
    };

    this.chimeNotes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C Pentatonic
  }

  /**
   * Initialize AudioContext on user interaction
   */
  async init() {
    if (this.isInitialized) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    // Master Gain & Analyser
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.85;

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.isInitialized = true;
    this.isPlaying = true;

    // Build generators
    this._initRain();
    this._initOcean();
    this._initWind();
    this._initFire();
    this._initBinaural();
    this._initDrone();
    this._initChimes();
  }

  /**
   * Rain Sound Generator (Pink noise + dual filters)
   */
  _initRain() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Pink noise generation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11;
      b6 = white * 0.115926;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;

    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.rain.mute ? 0 : this.channels.rain.volume;

    const panNode = this.ctx.createStereoPanner();
    panNode.pan.value = this.channels.rain.pan;

    noiseNode.connect(filter);
    filter.connect(panNode);
    panNode.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();
    this.channels.rain.gainNode = gainNode;
    this.channels.rain.panNode = panNode;
  }

  /**
   * Ocean Waves Generator (Modulated brownian noise)
   */
  _initOcean() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    // LFO for wave modulation
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.12; // Wave cycle ~10 seconds
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 350; // Filter frequency sweep range

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.ocean.mute ? 0 : this.channels.ocean.volume;

    const panNode = this.ctx.createStereoPanner();

    noiseNode.connect(filter);
    filter.connect(panNode);
    panNode.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();
    lfo.start();

    this.channels.ocean.gainNode = gainNode;
    this.channels.ocean.panNode = panNode;
  }

  /**
   * Forest Wind Generator (Bandpass noise + wind gust LFO)
   */
  _initWind() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500;
    filter.Q.value = 3.0;

    // Gust LFO
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.2;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 300;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.wind.mute ? 0 : this.channels.wind.volume;

    const panNode = this.ctx.createStereoPanner();

    noiseNode.connect(filter);
    filter.connect(panNode);
    panNode.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();
    lfo.start();

    this.channels.wind.gainNode = gainNode;
    this.channels.wind.panNode = panNode;
  }

  /**
   * Fireplace Crackle (Impulse clicks + warm noise)
   */
  _initFire() {
    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.fire.mute ? 0 : this.channels.fire.volume;

    const panNode = this.ctx.createStereoPanner();

    // Crackle impulse generator loop
    const triggerCrackle = () => {
      if (!this.isPlaying || !this.ctx) return;

      if (Math.random() < 0.35) {
        const osc = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        osc.type = Math.random() > 0.5 ? 'triangle' : 'sawtooth';
        osc.frequency.value = 400 + Math.random() * 2000;

        const now = this.ctx.currentTime;
        clickGain.gain.setValueAtTime(0.08 * Math.random(), now);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01 + Math.random() * 0.02);

        osc.connect(clickGain);
        clickGain.connect(panNode);
        osc.start(now);
        osc.stop(now + 0.03);
      }
      setTimeout(triggerCrackle, 30 + Math.random() * 90);
    };

    panNode.connect(gainNode);
    gainNode.connect(this.masterGain);

    triggerCrackle();

    this.channels.fire.gainNode = gainNode;
    this.channels.fire.panNode = panNode;
  }

  /**
   * Binaural Beats Generator (Stereo separated sine waves)
   */
  _initBinaural() {
    const merger = this.ctx.createChannelMerger(2);

    const leftOsc = this.ctx.createOscillator();
    const rightOsc = this.ctx.createOscillator();

    leftOsc.type = 'sine';
    rightOsc.type = 'sine';

    this.updateBinauralFreqs();

    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.binaural.mute ? 0 : this.channels.binaural.volume;

    leftOsc.connect(merger, 0, 0); // Left channel
    rightOsc.connect(merger, 0, 1); // Right channel

    merger.connect(gainNode);
    gainNode.connect(this.masterGain);

    leftOsc.start();
    rightOsc.start();

    this.channels.binaural.leftOsc = leftOsc;
    this.channels.binaural.rightOsc = rightOsc;
    this.channels.binaural.gainNode = gainNode;
  }

  updateBinauralFreqs() {
    if (!this.channels.binaural.leftOsc) return;
    const carrier = this.channels.binaural.carrierFreq;
    const beat = this.channels.binaural.beatFreq;

    const now = this.ctx.currentTime;
    this.channels.binaural.leftOsc.frequency.setTargetAtTime(carrier, now, 0.1);
    this.channels.binaural.rightOsc.frequency.setTargetAtTime(carrier + beat, now, 0.1);
  }

  /**
   * Harmonic Drone Generator (Subtle polyphonic synth pad)
   */
  _initDrone() {
    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.drone.mute ? 0 : this.channels.drone.volume;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 350;

    const freqs = [130.81, 196.00, 261.63, 329.63]; // C3, G3, C4, E4
    const nodes = [];

    freqs.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const oscGain = this.ctx.createGain();
      oscGain.gain.value = 0.25;

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      nodes.push(osc);
    });

    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    this.channels.drone.gainNode = gainNode;
    this.channels.drone.nodes = nodes;
  }

  /**
   * Generative Chimes (Algorithmic metallic bells)
   */
  _initChimes() {
    const gainNode = this.ctx.createGain();
    gainNode.gain.value = this.channels.chimes.mute ? 0 : this.channels.chimes.volume;
    gainNode.connect(this.masterGain);
    this.channels.chimes.gainNode = gainNode;

    const triggerChime = () => {
      if (!this.isPlaying || !this.ctx || this.channels.chimes.mute || this.channels.chimes.volume === 0) {
        this.channels.chimes.timerId = setTimeout(triggerChime, 2000);
        return;
      }

      const note = this.chimeNotes[Math.floor(Math.random() * this.chimeNotes.length)];
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner();

      osc.type = 'sine';
      osc.frequency.value = note;
      panner.pan.value = (Math.random() * 2 - 1) * 0.7; // Random stereo placement

      const now = this.ctx.currentTime;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

      osc.connect(panner);
      panner.connect(noteGain);
      noteGain.connect(gainNode);

      osc.start(now);
      osc.stop(now + 3.6);

      // Next chime interval: 2s to 7s random delay
      const nextDelay = 2000 + Math.random() * 5000;
      this.channels.chimes.timerId = setTimeout(triggerChime, nextDelay);
    };

    triggerChime();
  }

  /**
   * Channel Volume Control
   */
  setChannelVolume(name, val) {
    if (this.channels[name]) {
      this.channels[name].volume = val;
      if (this.channels[name].gainNode && !this.channels[name].mute) {
        this.channels[name].gainNode.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
      }
    }
  }

  /**
   * Channel Mute Toggle
   */
  setChannelMute(name, mute) {
    if (this.channels[name]) {
      this.channels[name].mute = mute;
      if (this.channels[name].gainNode) {
        const targetVol = mute ? 0 : this.channels[name].volume;
        this.channels[name].gainNode.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.05);
      }
    }
  }

  /**
   * Set Master Volume
   */
  setMasterVolume(val) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Audio FFT Frequency Data for Visualizer
   */
  getFrequencyData(array) {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(array);
    }
  }

  /**
   * Audio Waveform Data for Visualizer
   */
  getWaveformData(array) {
    if (this.analyser) {
      this.analyser.getByteTimeDomainData(array);
    }
  }

  /**
   * Pause / Resume Engine
   */
  togglePlay() {
    if (!this.ctx) return;
    if (this.ctx.state === 'running') {
      this.ctx.suspend();
      this.isPlaying = false;
    } else {
      this.ctx.resume();
      this.isPlaying = true;
    }
  }

  /**
   * Load Preset Configuration
   */
  loadPreset(config) {
    Object.keys(config).forEach(chKey => {
      if (this.channels[chKey]) {
        const setting = config[chKey];
        if (setting.volume !== undefined) this.setChannelVolume(chKey, setting.volume);
        if (setting.mute !== undefined) this.setChannelMute(chKey, setting.mute);
        if (chKey === 'binaural') {
          if (setting.carrierFreq) this.channels.binaural.carrierFreq = setting.carrierFreq;
          if (setting.beatFreq) this.channels.binaural.beatFreq = setting.beatFreq;
          this.updateBinauralFreqs();
        }
      }
    });
  }
}

export const audioEngine = new AudioEngine();
