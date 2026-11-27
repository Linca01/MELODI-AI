/**
 * Maps linear FFT magnitude bins (0..255) into logarithmically spaced
 * visual equalizer bars normalized to [0, 1].
 */
export function computeLogFrequencyBars(
  frequencyData: Uint8Array,
  barCount: number,
  minFloor = 0.06
): number[] {
  if (barCount <= 0) return [];
  const binCount = frequencyData.length;
  if (binCount === 0) {
    return Array.from({ length: barCount }, () => minFloor);
  }

  // Focus on musically active spectrum (skip DC bin 0, use up to ~85% of Nyquist)
  const usableBins = Math.max(1, Math.floor(binCount * 0.85));
  const bars: number[] = new Array(barCount);

  for (let i = 0; i < barCount; i++) {
    const startRatio = i / barCount;
    const endRatio = (i + 1) / barCount;

    // Gentle logarithmic curve so bass & low-mids get crisp separation
    const startBin = Math.min(
      usableBins - 1,
      Math.floor(Math.pow(startRatio, 1.45) * usableBins)
    );
    const endBin = Math.min(
      usableBins,
      Math.max(startBin + 1, Math.ceil(Math.pow(endRatio, 1.45) * usableBins))
    );

    let sum = 0;
    let count = 0;
    for (let b = startBin; b < endBin; b++) {
      sum += frequencyData[b];
      count++;
    }

    const avgNorm = count > 0 ? sum / count / 255 : 0;
    // Slight perceptual boost for quieter high-frequency harmonics
    const trebleBoost = 1 + (i / Math.max(1, barCount - 1)) * 0.25;
    const clamped = Math.min(1, Math.max(minFloor, avgNorm * trebleBoost));
    bars[i] = Number(clamped.toFixed(4));
  }

  return bars;
}

/**
 * Applies studio meter ballistics: fast attack on transients, smooth release on decay.
 */
export function smoothBars(
  prevBars: number[],
  targetBars: number[],
  attack = 0.5,
  release = 0.2
): number[] {
  return targetBars.map((target, idx) => {
    const prev = prevBars[idx] ?? 0;
    const factor = target > prev ? attack : release;
    const next = prev + (target - prev) * factor;
    return Number(Math.min(1, Math.max(0, next)).toFixed(4));
  });
}

/**
 * Smoothly decays equalizer bars toward a resting baseline when playback pauses.
 */
export function decayBarsToIdle(
  prevBars: number[],
  floor = 0.08,
  decayFactor = 0.82
): { bars: number[]; settled: boolean } {
  let settled = true;
  const bars = prevBars.map((val) => {
    const next = floor + (val - floor) * decayFactor;
    if (Math.abs(next - floor) > 0.008) {
      settled = false;
      return Number(next.toFixed(4));
    }
    return floor;
  });
  return { bars, settled };
}

export function computePeakLevel(bars: number[]): number {
  if (bars.length === 0) return 0;
  let peak = 0;
  for (let i = 0; i < bars.length; i++) {
    if (bars[i] > peak) peak = bars[i];
  }
  return Number(peak.toFixed(3));
}
