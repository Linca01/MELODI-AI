import type { CreateSongPayload, DownloadFormat, Track } from '../types/music';
import { buildExtendedTrack, buildGeneratedTrackPair } from '../utils/musicLogic';
import { synthesizeTrackWavBytes } from '../utils/wavEncoder';

const SIMULATED_GENERATION_DELAY_MS = 3000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * REST-ready service layer for MelodiAI.
 * Swap the simulated promises below with `fetch('/api/songs/generate', ...)`
 * when connecting to a production music generation backend.
 */
export const musicApi = {
  async generateSongs(payload: CreateSongPayload): Promise<[Track, Track]> {
    await wait(SIMULATED_GENERATION_DELAY_MS);
    return buildGeneratedTrackPair(payload, Date.now());
  },

  async extendSong(sourceTrack: Track): Promise<Track> {
    await wait(SIMULATED_GENERATION_DELAY_MS);
    return buildExtendedTrack(sourceTrack, Date.now());
  },

  downloadTrackFile(track: Track, format: DownloadFormat): void {
    const wavBytes = synthesizeTrackWavBytes(
      track.synthPreset,
      track.seed,
      Math.min(24, Math.max(16, Math.round(track.durationSec / 6)))
    );
    const mime = format === 'wav' ? 'audio/wav' : 'audio/mpeg';
    const blob = new Blob([wavBytes.buffer as ArrayBuffer], { type: mime });
    const url = URL.createObjectURL(blob);
    const safeFilename = track.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${safeFilename || 'melodiai-track'}.${format}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
