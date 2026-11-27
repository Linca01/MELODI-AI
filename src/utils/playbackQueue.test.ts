import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShuffledOrder,
  cycleRepeatMode,
  resolveStepTrack,
  syncShuffledOrder,
} from './playbackQueue';

test('cycleRepeatMode cycles off -> all -> one -> off', () => {
  assert.equal(cycleRepeatMode('off'), 'all');
  assert.equal(cycleRepeatMode('all'), 'one');
  assert.equal(cycleRepeatMode('one'), 'off');
});

test('buildShuffledOrder anchors active track first and preserves all unique tracks', () => {
  const ids = ['t1', 't2', 't3', 't4', 't5'];
  // Deterministic RNG
  let step = 0;
  const rng = () => {
    step = (step + 1) % 5;
    return step / 5;
  };

  const shuffled = buildShuffledOrder(ids, 't3', rng);
  assert.equal(shuffled[0], 't3');
  assert.equal(shuffled.length, ids.length);
  assert.deepEqual([...shuffled].sort(), [...ids].sort());
});

test('syncShuffledOrder removes deleted tracks and appends newly added tracks', () => {
  const synced = syncShuffledOrder(['t3', 't1', 't2'], ['t1', 't3', 't4'], 't3', () => 0.1);
  assert.deepEqual(synced, ['t3', 't1', 't4']);
});

test('resolveStepTrack handles repeat off, all, and one on auto-advance and manual step', () => {
  const queue = ['a', 'b', 'c'];

  // Repeat one on auto-advance restarts active track
  const repeatOneAuto = resolveStepTrack({
    orderedTrackIds: queue,
    activeTrackId: 'b',
    direction: 1,
    repeatMode: 'one',
    isAutoAdvance: true,
  });
  assert.deepEqual(repeatOneAuto, {
    nextTrackId: 'b',
    shouldRestartCurrent: true,
    shouldStop: false,
  });

  // Repeat off at end of queue stops on auto-advance
  const repeatOffEnd = resolveStepTrack({
    orderedTrackIds: queue,
    activeTrackId: 'c',
    direction: 1,
    repeatMode: 'off',
    isAutoAdvance: true,
  });
  assert.deepEqual(repeatOffEnd, {
    nextTrackId: 'c',
    shouldRestartCurrent: false,
    shouldStop: true,
  });

  // Repeat all at end of queue wraps to index 0
  const repeatAllEnd = resolveStepTrack({
    orderedTrackIds: queue,
    activeTrackId: 'c',
    direction: 1,
    repeatMode: 'all',
    isAutoAdvance: true,
  });
  assert.deepEqual(repeatAllEnd, {
    nextTrackId: 'a',
    shouldRestartCurrent: false,
    shouldStop: false,
  });

  // Manual previous from first item wraps to last item
  const manualPrev = resolveStepTrack({
    orderedTrackIds: queue,
    activeTrackId: 'a',
    direction: -1,
    repeatMode: 'off',
    isAutoAdvance: false,
  });
  assert.deepEqual(manualPrev, {
    nextTrackId: 'c',
    shouldRestartCurrent: false,
    shouldStop: false,
  });
});
