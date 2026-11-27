import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExportFilename,
  serializePlaylistToJson,
  serializePlaylistToM3u,
} from './playlistExport';
import { SEED_PLAYLISTS, SEED_TRACKS } from '../data/seedTracks';

test('buildExportFilename produces safe filenames for JSON and M3U', () => {
  assert.equal(buildExportFilename('Late Night Coding', 'json'), 'late-night-coding.json');
  assert.equal(buildExportFilename('Energi Panggung! #1', 'm3u'), 'energi-panggung-1.m3u');
  assert.equal(buildExportFilename('   ', 'm3u'), 'melodiai-playlist.m3u');
});

test('serializePlaylistToJson produces valid structured playlist JSON', () => {
  const playlist = SEED_PLAYLISTS[0];
  const tracks = SEED_TRACKS.slice(0, 2);
  const raw = serializePlaylistToJson(playlist, tracks, '2026-11-26T21:00:00.000Z');
  const parsed = JSON.parse(raw);

  assert.equal(parsed.version, '1.0');
  assert.equal(parsed.exportedAt, '2026-11-26T21:00:00.000Z');
  assert.equal(parsed.playlist.name, playlist.name);
  assert.equal(parsed.playlist.trackCount, 2);
  assert.equal(parsed.tracks.length, 2);
  assert.equal(parsed.tracks[0].title, tracks[0].title);
  assert.equal(parsed.tracks[0].filename, 'neon-sudirman-1989.wav');
  assert.equal(parsed.tracks[1].instrumental, true);
});

test('serializePlaylistToM3u produces spec-compliant Extended M3U entries', () => {
  const playlist = {
    ...SEED_PLAYLISTS[0],
    name: 'Late Night\nCoding',
  };
  const tracks = [
    { ...SEED_TRACKS[0], title: 'Neon\nSudirman 1989', artist: 'Anda' },
    SEED_TRACKS[1],
  ];

  const m3u = serializePlaylistToM3u(playlist, tracks);
  const lines = m3u.trim().split('\n');

  assert.equal(lines[0], '#EXTM3U');
  assert.equal(lines[1], '#PLAYLIST:Late Night Coding');
  assert.equal(lines[2], `#EXTINF:${tracks[0].durationSec},Anda - Neon Sudirman 1989`);
  assert.equal(lines[3], 'neon-sudirman-1989.wav');
  assert.equal(lines[4], `#EXTINF:${tracks[1].durationSec},Anda - Hujan di Jendela Kopi`);
  assert.equal(lines[5], 'hujan-di-jendela-kopi.wav');
});
