export type NavSection = 'explore' | 'create' | 'library' | 'playlists';

export type CreatorMode = 'simple' | 'custom';

export type ModelVersion = 'v3.5' | 'v4.0';

export type DownloadFormat = 'mp3' | 'wav';

export type SynthPreset =
  | 'synthwave'
  | 'lofi'
  | 'koplo'
  | 'jazz'
  | 'rock'
  | 'pop'
  | 'acoustic';

export interface Track {
  id: string;
  title: string;
  artist: string;
  prompt: string;
  style: string;
  genres: string[];
  lyrics: string;
  instrumental: boolean;
  modelVersion: ModelVersion;
  durationSec: number;
  coverUrl: string;
  coverGradient: string;
  likes: number;
  isLiked: boolean;
  plays: number;
  createdAt: string;
  isCommunity: boolean;
  isExtended?: boolean;
  parentTrackId?: string;
  synthPreset: SynthPreset;
  seed: number;
  waveform: number[];
}

export interface CreateSongPayload {
  mode: CreatorMode;
  prompt: string;
  lyrics: string;
  instrumental: boolean;
  style: string;
  title: string;
  modelVersion: ModelVersion;
}

export interface GeneratingJob {
  id: string;
  title: string;
  style: string;
  modelVersion: ModelVersion;
  count: number;
  isExtend?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
