'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

const BAR_COUNT = 48;
const IDLE_LEVEL = 0.06;

interface VoiceWaveformProps {
  active: boolean;
  className?: string;
}

function smoothLevels(levels: Float32Array, next: Float32Array, factor: number) {
  for (let i = 0; i < levels.length; i += 1) {
    levels[i] = levels[i]! * (1 - factor) + next[i]! * factor;
  }
}

export function VoiceWaveform({ active, className }: VoiceWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const levelsRef = useRef(new Float32Array(BAR_COUNT).fill(IDLE_LEVEL));

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const levels = levelsRef.current;
    levels.fill(IDLE_LEVEL);

    let cancelled = false;
    let animationFrame = 0;
    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let mediaStream: MediaStream | null = null;
    let timeData: Uint8Array<ArrayBuffer> | null = null;
    let fallbackPhase = 0;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * ratio));
      canvas.height = Math.max(1, Math.floor(height * ratio));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      if (cancelled) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const next = new Float32Array(BAR_COUNT);

      if (analyser && timeData) {
        analyser.getByteTimeDomainData(timeData);

        const samplesPerBar = Math.max(1, Math.floor(timeData.length / BAR_COUNT));
        for (let bar = 0; bar < BAR_COUNT; bar += 1) {
          let peak = 0;
          const start = bar * samplesPerBar;
          const end = Math.min(timeData.length, start + samplesPerBar);
          for (let i = start; i < end; i += 1) {
            const amplitude = Math.abs((timeData[i]! - 128) / 128);
            if (amplitude > peak) peak = amplitude;
          }
          // Boost quieter speech so spikes feel responsive.
          next[bar] = Math.min(1, peak * 2.4);
        }
      } else {
        fallbackPhase += 0.18;
        for (let bar = 0; bar < BAR_COUNT; bar += 1) {
          const wave =
            Math.sin(fallbackPhase + bar * 0.35) * 0.08 +
            Math.sin(fallbackPhase * 1.7 + bar * 0.55) * 0.05;
          next[bar] = IDLE_LEVEL + Math.max(0, wave);
        }
      }

      smoothLevels(levels, next, 0.35);

      ctx.clearRect(0, 0, width, height);

      const style = getComputedStyle(canvas);
      const color = style.color || 'currentColor';
      const midY = height / 2;
      const gap = width / BAR_COUNT;
      const barWidth = Math.max(2, gap * 0.45);

      ctx.fillStyle = color;
      ctx.globalAlpha = 0.95;

      for (let bar = 0; bar < BAR_COUNT; bar += 1) {
        const level = Math.max(IDLE_LEVEL, levels[bar]!);
        const barHeight = Math.max(2, level * height * 0.92);
        const x = bar * gap + (gap - barWidth) / 2;
        const y = midY - barHeight / 2;
        const radius = Math.min(barWidth / 2, 2 * (window.devicePixelRatio || 1));

        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, barWidth, barHeight, radius);
        } else {
          ctx.rect(x, y, barWidth, barHeight);
        }
        ctx.fill();
      }

      // Soft center baseline like Apple/WhatsApp recorders.
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, midY - 0.5 * (window.devicePixelRatio || 1), width, window.devicePixelRatio || 1);

      animationFrame = window.requestAnimationFrame(draw);
    };

    const startMic = async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
          video: false,
        });
        if (cancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.7;
        timeData = new Uint8Array(analyser.fftSize);

        const source = audioContext.createMediaStreamSource(mediaStream);
        source.connect(analyser);
      } catch {
        // Speech recognition may already own the mic; keep a gentle idle animation.
        mediaStream = null;
        analyser = null;
      }

      animationFrame = window.requestAnimationFrame(draw);
    };

    void startMic();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      mediaStream?.getTracks().forEach((track) => track.stop());
      void audioContext?.close();
      levels.fill(IDLE_LEVEL);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-destructive',
        className,
      )}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-10 w-full" />
    </div>
  );
}
