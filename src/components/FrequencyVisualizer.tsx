import { useEffect, useRef } from 'react';
import {
  getOrCreateAudioAnalyser,
  resumeAudioContext,
  type AudioAnalyserBundle,
} from '../utils/audioAnalyser';
import {
  computeLogFrequencyBars,
  computePeakLevel,
  decayBarsToIdle,
  smoothBars,
} from '../utils/visualizerMath';

interface FrequencyVisualizerProps {
  audioElement: HTMLAudioElement | null;
  isPlaying: boolean;
  isMuted: boolean;
  trackId: string | null;
  barCount?: number;
}

const IDLE_FLOOR = 0.1;

function drawRoundedBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

export function FrequencyVisualizer({
  audioElement,
  isPlaying,
  isMuted,
  trackId,
  barCount = 24,
}: FrequencyVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barsRef = useRef<number[]>(Array.from({ length: barCount }, () => IDLE_FLOOR));
  const peaksRef = useRef<number[]>(Array.from({ length: barCount }, () => IDLE_FLOOR));
  const analyserRef = useRef<AudioAnalyserBundle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let cancelled = false;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: rect.width || 136, height: rect.height || 32 };
    };

    const renderBars = (bars: number[], peaks: number[], active: boolean) => {
      const { width, height } = syncCanvasSize();
      ctx.clearRect(0, 0, width, height);

      const gap = 2.5;
      const barWidth = Math.max(2, (width - gap * (bars.length - 1)) / bars.length);

      const gradient = ctx.createLinearGradient(0, height, width, 0);
      if (active && !isMuted) {
        gradient.addColorStop(0, '#7C3AED');
        gradient.addColorStop(0.55, '#6366F1');
        gradient.addColorStop(1, '#EC4899');
      } else {
        gradient.addColorStop(0, 'rgba(161, 161, 170, 0.32)');
        gradient.addColorStop(1, 'rgba(161, 161, 170, 0.18)');
      }

      for (let i = 0; i < bars.length; i++) {
        const value = bars[i];
        const barHeight = Math.max(3, value * (height - 4));
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        ctx.fillStyle = gradient;
        drawRoundedBar(ctx, x, y, barWidth, barHeight, 1.5);

        // Subtle studio peak cap when audio is actively playing
        if (active && !isMuted && peaks[i] > IDLE_FLOOR + 0.08) {
          const peakY = Math.max(1, height - peaks[i] * (height - 4) - 2);
          ctx.fillStyle = 'rgba(244, 244, 248, 0.72)';
          ctx.fillRect(x, peakY, barWidth, 1.5);
        }
      }

      canvas.dataset.peakLevel = String(computePeakLevel(bars));
      canvas.dataset.visualizerState = active ? 'active' : 'idle';
    };

    // Connect Web Audio API AnalyserNode only when audio playback begins
    if (isPlaying && audioElement) {
      const bundle = getOrCreateAudioAnalyser(audioElement);
      analyserRef.current = bundle;
      void resumeAudioContext(bundle);
    }

    if (prefersReducedMotion) {
      const staticBars = Array.from({ length: barCount }, (_, i) =>
        isPlaying ? 0.22 + 0.35 * Math.sin((i / Math.max(1, barCount - 1)) * Math.PI) : IDLE_FLOOR
      );
      barsRef.current = staticBars;
      renderBars(staticBars, staticBars, isPlaying);
      return;
    }

    const tick = () => {
      if (cancelled) return;

      if (isPlaying && audioElement) {
        const bundle = analyserRef.current ?? getOrCreateAudioAnalyser(audioElement);
        analyserRef.current = bundle;

        let targetBars: number[];
        if (bundle && !isMuted) {
          bundle.analyser.getByteFrequencyData(bundle.frequencyData);
          targetBars = computeLogFrequencyBars(bundle.frequencyData, barCount, IDLE_FLOOR);
        } else {
          targetBars = Array.from({ length: barCount }, () => IDLE_FLOOR);
        }

        const nextBars = smoothBars(barsRef.current, targetBars, 0.55, 0.22);
        const nextPeaks = nextBars.map((val, idx) =>
          Math.max(val, (peaksRef.current[idx] ?? IDLE_FLOOR) - 0.014)
        );
        barsRef.current = nextBars;
        peaksRef.current = nextPeaks;
        renderBars(nextBars, nextPeaks, true);

        rafId = window.requestAnimationFrame(tick);
      } else {
        const { bars: decayed, settled } = decayBarsToIdle(barsRef.current, IDLE_FLOOR, 0.8);
        barsRef.current = decayed;
        peaksRef.current = decayed;
        renderBars(decayed, decayed, false);

        if (!settled) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [audioElement, isPlaying, isMuted, trackId, barCount]);

  return (
    <div
      className="hidden lg:flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#0E0E14]/90 px-2.5 py-1.5 shrink-0"
      title={isPlaying ? 'Spektrum frekuensi audio aktif' : 'Spektrum frekuensi audio'}
    >
      <canvas
        ref={canvasRef}
        data-testid="frequency-visualizer"
        data-visualizer-state={isPlaying ? 'active' : 'idle'}
        data-peak-level="0.1"
        role="img"
        aria-label={
          isPlaying
            ? 'Visualisasi spektrum frekuensi audio sedang aktif'
            : 'Visualisasi spektrum frekuensi audio dalam keadaan jeda'
        }
        className="h-7 w-[112px] xl:w-[136px] block"
      />
    </div>
  );
}
