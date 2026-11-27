export interface AudioAnalyserBundle {
  context: AudioContext;
  analyser: AnalyserNode;
  source: MediaElementAudioSourceNode;
  frequencyData: Uint8Array<ArrayBuffer>;
}

const elementAnalyserMap = new WeakMap<HTMLAudioElement, AudioAnalyserBundle>();

/**
 * Connects an HTMLAudioElement to a Web Audio API AnalyserNode exactly once
 * and returns the reusable bundle. Safe across React re-renders and StrictMode.
 */
export function getOrCreateAudioAnalyser(
  audioElement: HTMLAudioElement
): AudioAnalyserBundle | null {
  const existing = elementAnalyserMap.get(audioElement);
  if (existing) {
    return existing;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }

  try {
    const context = new AudioCtx();
    const analyser = context.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.76;
    analyser.minDecibels = -85;
    analyser.maxDecibels = -15;

    const source = context.createMediaElementSource(audioElement);
    source.connect(analyser);
    analyser.connect(context.destination);

    const frequencyData = new Uint8Array(
      new ArrayBuffer(analyser.frequencyBinCount)
    );

    const bundle: AudioAnalyserBundle = {
      context,
      analyser,
      source,
      frequencyData,
    };
    elementAnalyserMap.set(audioElement, bundle);
    return bundle;
  } catch {
    return null;
  }
}

export async function resumeAudioContext(bundle: AudioAnalyserBundle | null): Promise<void> {
  if (!bundle) return;
  if (bundle.context.state === 'suspended') {
    try {
      await bundle.context.resume();
    } catch {
      // Browser may block resume until a direct user gesture
    }
  }
}
