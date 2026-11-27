export type RepeatMode = 'off' | 'all' | 'one';

export function cycleRepeatMode(current: RepeatMode): RepeatMode {
  switch (current) {
    case 'off':
      return 'all';
    case 'all':
      return 'one';
    case 'one':
      return 'off';
  }
}

/**
 * Fisher-Yates shuffle that anchors the currently active track at index 0
 * so enabling shuffle during playback continues smoothly without immediately
 * replaying the current track.
 */
export function buildShuffledOrder(
  trackIds: string[],
  activeTrackId: string | null,
  rng: () => number = Math.random
): string[] {
  const uniqueIds = Array.from(new Set(trackIds));
  if (uniqueIds.length <= 1) return uniqueIds;

  const hasActive = Boolean(activeTrackId && uniqueIds.includes(activeTrackId));
  const pool = hasActive
    ? uniqueIds.filter((id) => id !== activeTrackId)
    : [...uniqueIds];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return hasActive && activeTrackId ? [activeTrackId, ...pool] : pool;
}

/**
 * Keeps a shuffled queue synchronized when tracks are added or removed.
 */
export function syncShuffledOrder(
  existingOrder: string[],
  currentTrackIds: string[],
  activeTrackId: string | null,
  rng: () => number = Math.random
): string[] {
  const validSet = new Set(currentTrackIds);
  const kept = existingOrder.filter((id) => validSet.has(id));
  const keptSet = new Set(kept);
  const added = currentTrackIds.filter((id) => !keptSet.has(id));

  if (kept.length === 0) {
    return buildShuffledOrder(currentTrackIds, activeTrackId, rng);
  }
  if (added.length === 0) {
    return kept;
  }

  // Shuffle newly added tracks and append them so playback order isn't disrupted
  const shuffledAdded = buildShuffledOrder(added, null, rng);
  return [...kept, ...shuffledAdded];
}

export interface StepTrackParams {
  orderedTrackIds: string[];
  activeTrackId: string | null;
  direction: -1 | 1;
  repeatMode: RepeatMode;
  isAutoAdvance?: boolean;
}

export interface StepTrackResolution {
  nextTrackId: string | null;
  shouldRestartCurrent: boolean;
  shouldStop: boolean;
}

/**
 * Resolves the next or previous track given the active queue order (linear or shuffled),
 * repeat mode ('off' | 'all' | 'one'), and whether the transition is automatic (onEnded).
 */
export function resolveStepTrack({
  orderedTrackIds,
  activeTrackId,
  direction,
  repeatMode,
  isAutoAdvance = false,
}: StepTrackParams): StepTrackResolution {
  if (orderedTrackIds.length === 0) {
    return { nextTrackId: null, shouldRestartCurrent: false, shouldStop: true };
  }

  if (isAutoAdvance && repeatMode === 'one' && activeTrackId) {
    return {
      nextTrackId: activeTrackId,
      shouldRestartCurrent: true,
      shouldStop: false,
    };
  }

  const currentIdx = activeTrackId ? orderedTrackIds.indexOf(activeTrackId) : -1;
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const rawNextIdx = safeIdx + direction;

  if (isAutoAdvance && repeatMode === 'off') {
    if (rawNextIdx >= orderedTrackIds.length || rawNextIdx < 0) {
      return {
        nextTrackId: activeTrackId ?? orderedTrackIds[0],
        shouldRestartCurrent: false,
        shouldStop: true,
      };
    }
    return {
      nextTrackId: orderedTrackIds[rawNextIdx],
      shouldRestartCurrent: false,
      shouldStop: false,
    };
  }

  // Wrap cleanly for repeatMode 'all' or manual Prev/Next controls
  const wrappedIdx =
    (rawNextIdx + orderedTrackIds.length) % orderedTrackIds.length;
  return {
    nextTrackId: orderedTrackIds[wrappedIdx],
    shouldRestartCurrent: orderedTrackIds.length === 1,
    shouldStop: false,
  };
}
