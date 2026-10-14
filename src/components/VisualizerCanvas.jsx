import React, { useRef, useEffect } from 'react';
import { audioEngine } from '../audio/AudioEngine';

export function VisualizerCanvas({ mode = 'nebula', activeTheme = 'aurora' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Canvas Resize Handler
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth * window.devicePixelRatio || window.innerWidth;
        canvas.height = parent.clientHeight * window.devicePixelRatio || window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Audio Data Buffers
    const freqData = new Uint8Array(128);
    const waveData = new Uint8Array(128);

    // Particle Setup for Nebula Mode
    const particleCount = 70;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 3 + 1.5,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      hue: Math.random() * 60 + (activeTheme === 'emerald' ? 140 : activeTheme === 'solar' ? 30 : 220)
    }));

    // Main Render Loop
    let gridOffset = 0;

    const render = () => {
      audioEngine.getFrequencyData(freqData);
      audioEngine.getWaveformData(waveData);

      // Compute average energy
      let sum = 0;
      for (let i = 0; i < freqData.length; i++) sum += freqData[i];
      const avgEnergy = sum / freqData.length;
      const energyFactor = avgEnergy / 255;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (mode === 'nebula') {
        // Mode 1: Nebula Particle Field
        particles.forEach((p, idx) => {
          const freqVal = freqData[idx % freqData.length] / 255;
          p.x += p.vx * (1 + freqVal * 2.5);
          p.y += p.vy * (1 + freqVal * 2.5);

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          const currentRadius = p.radius * (1 + freqVal * 2.2);

          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue + energyFactor * 60}, 85%, 65%, ${0.4 + freqVal * 0.5})`;
          ctx.shadowBlur = 15;
          ctx.shadowColor = `hsl(${p.hue}, 90%, 60%)`;
          ctx.fill();

          // Connect close particles with translucent glowing lines
          for (let j = idx + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 130) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `hsla(${p.hue}, 80%, 60%, ${0.25 * (1 - dist / 130) * (1 + energyFactor)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        });
      } else if (mode === 'waveform') {
        // Mode 2: Neon Oscilloscope Ribbon
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(99, 102, 241, 0.8)';
        ctx.lineWidth = 3 + energyFactor * 5;

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, 'rgba(6, 182, 212, 0.9)');
        gradient.addColorStop(0.5, 'rgba(99, 102, 241, 0.9)');
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0.9)');
        ctx.strokeStyle = gradient;

        ctx.beginPath();
        const sliceWidth = width / waveData.length;
        let x = 0;

        for (let i = 0; i < waveData.length; i++) {
          const v = waveData[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);

          x += sliceWidth;
        }

        ctx.stroke();
      } else if (mode === 'radial') {
        // Mode 3: Radial 360-degree Spectrum Ring
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) * 0.35 + energyFactor * 30;

        const numBars = 64;
        const angleStep = (Math.PI * 2) / numBars;

        for (let i = 0; i < numBars; i++) {
          const angle = i * angleStep;
          const val = freqData[i % freqData.length] / 255;
          const barHeight = val * 120 + 10;

          const x1 = centerX + Math.cos(angle) * radius;
          const y1 = centerY + Math.sin(angle) * radius;
          const x2 = centerX + Math.cos(angle) * (radius + barHeight);
          const y2 = centerY + Math.sin(angle) * (radius + barHeight);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);

          const hue = (i / numBars) * 360;
          ctx.strokeStyle = `hsla(${hue}, 85%, 65%, ${0.7 + val * 0.3})`;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 12;
          ctx.shadowColor = `hsl(${hue}, 90%, 60%)`;
          ctx.stroke();
        }
      } else if (mode === 'grid') {
        // Mode 4: Cyber Perspective Grid
        const horizon = height * 0.55;
        gridOffset = (gridOffset + 1 + energyFactor * 4) % 40;

        ctx.strokeStyle = `rgba(168, 85, 247, ${0.3 + energyFactor * 0.4})`;
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#a855f7';

        // Horizontal perspective lines
        for (let y = horizon; y < height; y += 20) {
          const adjustedY = y + gridOffset;
          if (adjustedY < height) {
            ctx.beginPath();
            ctx.moveTo(0, adjustedY);
            ctx.lineTo(width, adjustedY);
            ctx.stroke();
          }
        }

        // Perspective vertical lines emanating from horizon center
        const centerX = width / 2;
        const lineCount = 30;
        for (let i = -lineCount; i <= lineCount; i++) {
          const startX = centerX + i * 30;
          ctx.beginPath();
          ctx.moveTo(centerX, horizon);
          ctx.lineTo(startX, height);
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [mode, activeTheme]);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
