import type { Playlist, Track } from '../types/music';

export type PlaylistExportFormat = 'json' | 'm3u';

export interface ExportedTrackPayload {
  id: string;
  title: string;
  artist: string;
  style: string;
  genres: string[];
  durationSec: number;
  modelVersion: string;
  instrumental: boolean;
  prompt: string;
  lyrics: string;
  filename: string;
}

export interface ExportedPlaylistPayload {
  version: '1.0';
  exportedAt: string;
  playlist: {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    trackCount: number;
  };
  tracks: ExportedTrackPayload[];
}

export function slugifyFilename(value: string, fallback = 'melodiai-playlist'): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

export function buildExportFilename(
  playlistName: string,
  format: PlaylistExportFormat
): string {
  const base = slugifyFilename(playlistName, 'melodiai-playlist');
  return `${base}.${format}`;
}

export function buildTrackAudioFilename(track: Track): string {
  return `${slugifyFilename(track.title, track.id)}.wav`;
}

function sanitizeM3uField(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Serializes a playlist and its tracks to a structured, pretty-printed JSON string.
 */
export function serializePlaylistToJson(
  playlist: Playlist,
  tracks: Track[],
  exportedAt = new Date().toISOString()
): string {
  const payload: ExportedPlaylistPayload = {
    version: '1.0',
    exportedAt,
    playlist: {
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
      createdAt: playlist.createdAt,
      trackCount: tracks.length,
    },
    tracks: tracks.map((track) => ({
      id: track.id,
      title: track.title,
      artist: track.artist,
      style: track.style,
      genres: track.genres,
      durationSec: track.durationSec,
      modelVersion: track.modelVersion,
      instrumental: track.instrumental,
      prompt: track.prompt,
      lyrics: track.lyrics,
      filename: buildTrackAudioFilename(track),
    })),
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Serializes a playlist and its tracks to standard Extended M3U (#EXTM3U) format
 * compatible with VLC, Apple Music, foobar2000, Winamp, and other external players.
 */
export function serializePlaylistToM3u(
  playlist: Playlist,
  tracks: Track[]
): string {
  const lines: string[] = [
    '#EXTM3U',
    `#PLAYLIST:${sanitizeM3uField(playlist.name || 'MelodiAI Playlist')}`,
  ];

  for (const track of tracks) {
    const duration = Math.max(0, Math.round(track.durationSec));
    const artist = sanitizeM3uField(track.artist || 'MelodiAI');
    const title = sanitizeM3uField(track.title || 'Untitled');
    lines.push(`#EXTINF:${duration},${artist} - ${title}`);
    lines.push(buildTrackAudioFilename(track));
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Triggers a browser download of the exported playlist in JSON or M3U format.
 */
export function downloadExportedPlaylist(
  playlist: Playlist,
  tracks: Track[],
  format: PlaylistExportFormat
): string {
  const content =
    format === 'json'
      ? serializePlaylistToJson(playlist, tracks)
      : serializePlaylistToM3u(playlist, tracks);

  const mimeType =
    format === 'json'
      ? 'application/json;charset=utf-8'
      : 'audio/x-mpegurl;charset=utf-8';

  const filename = buildExportFilename(playlist.name, format);
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
