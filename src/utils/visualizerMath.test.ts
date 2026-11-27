import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLogFrequencyBars,
  computePeakLevel,
  decayBarsToIdle,
  smoothBars,
} from './visualizerMath';

test('computeLogFrequencyBars produces normalized bars matching requested count', () => {
  const silent = new Uint8Array(64);
  const idleBars = computeLogFrequencyBars(silent, 24, 0.08);
  assert.equal(idleBars.length, 24);
  assert.ok(idleBars.every((b) => b === 0.08));

  const loud = new Uint8Array(64).fill(255);
  const loudBars = computeLogFrequencyBars(loud, 24, 0.08);
  assert.equal(loudBars.length, 24);
  assert.ok(loudBars.every((b) => b === 1));

  // Bass-heavy spectrum produces higher left bars than right bars
  const bassHeavy = new Uint8Array(64);
  for (let i = 0; i < 8; i++) bassHeavy[i] = 220;
  const bassBars = computeLogFrequencyBars(bassHeavy, 16, 0.06);
  assert.ok(bassBars[0] > bassBars[15]);
});

test('smoothBars uses faster attack than release', () => {
  const rising = smoothBars([0.1], [0.9], 0.5, 0.2);
  const falling = smoothBars([0.9], [0.1], 0.5, 0.2);

  assert.equal(rising[0], 0.5);
  assert.equal(falling[0], 0.74);
});

test('decayBarsToIdle converges to resting floor and reports settled state', () => {
  let state = { bars: [0.9, 0.6, 0.3], settled: false };
  for (let i = 0; i < 40 && !state.settled; i++) {
    state = decayBarsToIdle(state.bars, 0.08, 0.8);
  }
  assert.equal(state.settled, true);
  assert.deepEqual(state.bars, [0.08, 0.08, 0.08]);
  assert.equal(computePeakLevel([0.2, 0.85, 0.4]), 0.85);
});
