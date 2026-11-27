import type { SynthPreset } from '../types/music';

interface PresetConfig {
  bpm: number;
  chords: number[][];
  leadScale: number[];
  waveformType: 'saw' | 'sine' | 'triangle' | 'square';
  swing: number;
  hasKoploKendang: boolean;
}

const PRESET_CONFIGS: Record<SynthPreset, PresetConfig> = {
  synthwave: {
    bpm: 112,
    chords: [
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [116.54, 146.83, 174.61, 220.0], // BbMaj7
      [130.81, 164.81, 196.0, 246.94], // CMaj7
      [110.0, 130.81, 164.81, 196.0],  // Am7
    ],
    leadScale: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33],
    waveformType: 'saw',
    swing: 0,
    hasKoploKendang: false,
  },
  lofi: {
    bpm: 82,
    chords: [
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [110.0, 130.81, 164.81, 196.0],  // Am7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G7
    ],
    leadScale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    waveformType: 'sine',
    swing: 0.04,
    hasKoploKendang: false,
  },
  koplo: {
    bpm: 138,
    chords: [
      [110.0, 130.81, 164.81],         // Am
      [174.61, 220.0, 261.63],         // F
      [130.81, 164.81, 196.0],         // C
      [164.81, 207.65, 246.94],        // E
    ],
    leadScale: [440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 830.61],
    waveformType: 'square',
    swing: 0.02,
    hasKoploKendang: true,
  },
  jazz: {
    bpm: 96,
    chords: [
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [196.0, 246.94, 293.66, 349.23, 440.0],  // G13
      [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
      [110.0, 138.59, 164.81, 196.0],          // A7
    ],
    leadScale: [261.63, 293.66, 311.13, 329.63, 392.0, 440.0, 493.88],
    waveformType: 'triangle',
    swing: 0.06,
    hasKoploKendang: false,
  },
  rock: {
    bpm: 126,
    chords: [
      [82.41, 123.47, 164.81],         // E5
      [98.0, 146.83, 196.0],           // G5
      [110.0, 164.81, 220.0],          // A5
      [73.42, 110.0, 146.83],          // D5
    ],
    leadScale: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
    waveformType: 'saw',
    swing: 0,
    hasKoploKendang: false,
  },
  pop: {
    bpm: 118,
    chords: [
      [130.81, 164.81, 196.0],         // C
      [196.0, 246.94, 293.66],         // G
      [110.0, 130.81, 164.81],         // Am
      [174.61, 220.0, 261.63],         // F
    ],
    leadScale: [523.25, 587.33, 659.25, 783.99, 880.0],
    waveformType: 'triangle',
    swing: 0,
    hasKoploKendang: false,
  },
  acoustic: {
    bpm: 92,
    chords: [
      [196.0, 246.94, 293.66],         // G
      [146.83, 185.0, 220.0],          // D
      [164.81, 196.0, 246.94],         // Em
      [130.81, 164.81, 196.0],         // C
    ],
    leadScale: [392.0, 440.0, 493.88, 587.33, 659.25],
    waveformType: 'triangle',
    swing: 0,
    hasKoploKendang: false,
  },
};

function seededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function oscSample(type: PresetConfig['waveformType'], phase: number): number {
  const frac = phase - Math.floor(phase);
  switch (type) {
    case 'sine':
      return Math.sin(2 * Math.PI * frac);
    case 'triangle':
      return 1 - 4 * Math.abs(Math.round(frac - 0.25) - (frac - 0.25));
    case 'square':
      return frac < 0.5 ? 0.65 : -0.65;
    case 'saw':
      return (2 * frac - 1) * 0.7;
  }
}

/**
 * Generates deterministic normalized waveform bar heights (0.18 to 1.0)
 * used for rendering interactive audio waveforms without heavy runtime FFT.
 */
export function generateWaveformBars(seed: number, barCount = 48): number[] {
  const rand = seededRandom(seed * 31 + 17);
  const bars: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const progress = i / Math.max(1, barCount - 1);
    // Musical envelope: gentle intro, fuller chorus mid-section, smooth outro
    const macroEnvelope = 0.45 + 0.55 * Math.sin(Math.PI * Math.pow(progress, 0.85));
    const microBeat = i % 4 === 0 ? 0.18 : i % 2 === 0 ? 0.08 : 0;
    const raw = macroEnvelope * (0.45 + rand() * 0.55) + microBeat;
    bars.push(Number(Math.min(1, Math.max(0.18, raw)).toFixed(3)));
  }
  return bars;
}

/**
 * Synthesizes a genuine 16-bit mono PCM RIFF WAV byte array for a track preset & seed.
 * Produces real audible music (chords, bass, melody arpeggio, kick/snare/kendang percussion)
 * that plays natively in HTML5 <audio> and downloads as a valid playable .wav file.
 */
export function synthesizeTrackWavBytes(
  preset: SynthPreset,
  seed: number,
  durationSeconds = 18,
  sampleRate = 22050
): Uint8Array {
  const cfg = PRESET_CONFIGS[preset] ?? PRESET_CONFIGS.pop;
  const rand = seededRandom(seed);
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const pcm = new Int16Array(numSamples);

  const beatDuration = 60 / cfg.bpm;
  const barDuration = beatDuration * 4;
  const stepDuration = beatDuration / 2; // eighth notes

  // Generate a deterministic 16-step melody motif for this song seed
  const melodyPattern: (number | null)[] = [];
  for (let s = 0; s < 16; s++) {
    if (rand() < 0.25) {
      melodyPattern.push(null);
    } else {
      const idx = Math.floor(rand() * cfg.leadScale.length);
      melodyPattern.push(cfg.leadScale[idx]);
    }
  }

  let lofiNoiseState = seed % 997;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const barIndex = Math.floor(t / barDuration) % cfg.chords.length;
    const chord = cfg.chords[barIndex];
    const beatPos = (t % beatDuration) / beatDuration;
    const stepIndex = Math.floor(t / stepDuration) % 16;
    const stepLocalT = t % stepDuration;

    // 1. Warm chord pad
    let pad = 0;
    const chordEnv = Math.min(1, (t % barDuration) * 8) * Math.exp(-((t % barDuration) * 0.45));
    for (let n = 0; n < chord.length; n++) {
      const freq = chord[n];
      pad += Math.sin(2 * Math.PI * freq * t) * 0.65;
      pad += oscSample(cfg.waveformType, freq * 0.5 * t) * 0.2;
    }
    pad = (pad / chord.length) * 0.28 * (0.55 + 0.45 * chordEnv);

    // 2. Sub-bass pulse
    const bassFreq = chord[0] * 0.5;
    const bassEnv = Math.exp(-beatPos * 3.8);
    const bass = Math.sin(2 * Math.PI * bassFreq * t) * 0.28 * bassEnv;

    // 3. Melody pluck / lead
    let lead = 0;
    const noteFreq = melodyPattern[stepIndex];
    if (noteFreq) {
      const noteEnv = Math.min(1, stepLocalT * 60) * Math.exp(-stepLocalT * 6.5);
      lead =
        (oscSample(cfg.waveformType, noteFreq * t) * 0.55 +
          Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.15) *
        0.22 *
        noteEnv;
    }

    // 4. Kick drum on beats 0 & 2 (or 4-on-the-floor for synthwave/koplo)
    const beatInBar = Math.floor(t / beatDuration) % 4;
    let drums = 0;
    const kickTrigger =
      preset === 'synthwave' || preset === 'koplo'
        ? true
        : beatInBar === 0 || beatInBar === 2;
    if (kickTrigger) {
      const kickLocal = t % beatDuration;
      if (kickLocal < 0.14) {
        const kickPitch = 125 * Math.exp(-kickLocal * 28) + 46;
        const kickEnv = Math.exp(-kickLocal * 22);
        drums += Math.sin(2 * Math.PI * kickPitch * kickLocal) * 0.34 * kickEnv;
      }
    }

    // 5. Snare / hi-hat / Dangdut Koplo syncopated kendang ("tak-dung-tak")
    lofiNoiseState = (lofiNoiseState * 1103515245 + 12345) & 0x7fffffff;
    const whiteNoise = (lofiNoiseState / 0x3fffffff) - 1;

    if (beatInBar === 1 || beatInBar === 3) {
      const snareLocal = t % beatDuration;
      if (snareLocal < 0.11) {
        const snareEnv = Math.exp(-snareLocal * 28);
        drums += whiteNoise * 0.16 * snareEnv;
      }
    }

    if (cfg.hasKoploKendang) {
      // Syncopated kendang tom resonance on offbeat 16ths
      const sixteenth = beatDuration / 4;
      const sixIdx = Math.floor(t / sixteenth) % 8;
      const sixLocal = t % sixteenth;
      if ((sixIdx === 2 || sixIdx === 5 || sixIdx === 7) && sixLocal < 0.09) {
        const kendangFreq = sixIdx === 5 ? 190 : 280;
        const kendangEnv = Math.exp(-sixLocal * 30);
        drums += Math.sin(2 * Math.PI * kendangFreq * sixLocal) * 0.24 * kendangEnv;
      }
    } else if (stepLocalT < 0.03) {
      // Subtle hi-hat tick
      drums += whiteNoise * 0.045 * Math.exp(-stepLocalT * 95);
    }

    // Gentle vinyl warmth crackle for Lo-Fi
    const vinylTexture = preset === 'lofi' && Math.abs(whiteNoise) > 0.985 ? whiteNoise * 0.06 : 0;

    // Master fade-in & fade-out to avoid pops
    const fadeIn = Math.min(1, t / 0.25);
    const fadeOut = Math.min(1, Math.max(0, (durationSeconds - t) / 0.6));
    const mixed = (pad + bass + lead + drums + vinylTexture) * fadeIn * fadeOut;

    // Soft tanh limiter
    const limited = Math.tanh(mixed * 1.15);
    pcm[i] = Math.max(-32767, Math.min(32767, Math.round(limited * 32767)));
  }

  return encodePcm16ToWav(pcm, sampleRate, 1);
}

export function encodePcm16ToWav(
  samples: Int16Array,
  sampleRate: number,
  numChannels = 1
): Uint8Array {
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM header size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(offset, samples[i], true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

const audioUrlCache = new Map<string, string>();

/**
 * Returns a cached browser Blob URL for the synthesized track audio.
 */
export function getOrCreateTrackAudioUrl(
  trackId: string,
  preset: SynthPreset,
  seed: number,
  durationSec = 20
): string {
  const existing = audioUrlCache.get(trackId);
  if (existing) {
    return existing;
  }
  // Synthesize a rich 18-24s loopable audio clip quickly (<20ms)
  const synthLen = Math.min(24, Math.max(16, Math.round(durationSec / 6)));
  const wavBytes = synthesizeTrackWavBytes(preset, seed, synthLen);
  const blob = new Blob([wavBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  audioUrlCache.set(trackId, url);
  return url;
}
