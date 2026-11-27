import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CREDITS_PER_GENERATION,
  addTrackToPlaylistList,
  buildExtendedTrack,
  buildGeneratedTrackPair,
  filterTracks,
  formatDuration,
  getMatchedLyricExcerpt,
  inferSynthPreset,
  insertLyricStructureTag,
  removeTrackFromPlaylistList,
  toggleStyleTag,
  validateCreatePayload,
} from './musicLogic';
import { generateWaveformBars, synthesizeTrackWavBytes } from './wavEncoder';
import type { CreateSongPayload, Playlist } from '../types/music';

test('formatDuration formats mm:ss accurately', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(164), '2:44');
  assert.equal(formatDuration(-10), '0:00');
});

test('validateCreatePayload rejects empty Simple prompt and insufficient credits', () => {
  const emptySimple: CreateSongPayload = {
    mode: 'simple',
    prompt: '   ',
    lyrics: '',
    instrumental: false,
    style: '',
    title: '',
    modelVersion: 'v4.0',
  };
  assert.equal(validateCreatePayload(emptySimple, 50).valid, false);
  assert.equal(
    validateCreatePayload({ ...emptySimple, prompt: 'Lagu Synthwave malam' }, 5).valid,
    false
  );
  assert.equal(
    validateCreatePayload({ ...emptySimple, prompt: 'Lagu Synthwave malam' }, CREDITS_PER_GENERATION).valid,
    true
  );
});

test('validateCreatePayload handles Custom mode with Instrumental toggle', () => {
  const customNoLyrics: CreateSongPayload = {
    mode: 'custom',
    prompt: '',
    lyrics: '',
    instrumental: false,
    style: 'Lo-Fi, Jazz',
    title: 'Malam Tenang',
    modelVersion: 'v3.5',
  };
  assert.equal(validateCreatePayload(customNoLyrics, 50).valid, false);
  assert.equal(validateCreatePayload({ ...customNoLyrics, instrumental: true }, 50).valid, true);
  assert.equal(validateCreatePayload({ ...customNoLyrics, lyrics: '[Verse]\nHalo' }, 50).valid, true);
});

test('toggleStyleTag adds and removes genre chips cleanly without duplicates', () => {
  assert.equal(toggleStyleTag('', 'Synthwave'), 'Synthwave');
  assert.equal(toggleStyleTag('Synthwave', 'Lo-Fi'), 'Synthwave, Lo-Fi');
  assert.equal(toggleStyleTag('Synthwave, Lo-Fi', 'synthwave'), 'Lo-Fi');
  assert.equal(toggleStyleTag('Lo-Fi', 'Lo-Fi'), '');
});

test('insertLyricStructureTag appends structure tags with clean spacing', () => {
  assert.equal(insertLyricStructureTag('', '[Verse]'), '[Verse]\n');
  assert.equal(insertLyricStructureTag('[Verse]\nBaris satu', '[Chorus]'), '[Verse]\nBaris satu\n\n[Chorus]\n');
});

test('buildGeneratedTrackPair creates 2 distinct playable variations with matched preset', () => {
  const payload: CreateSongPayload = {
    mode: 'custom',
    prompt: '',
    lyrics: '[Verse]\nKendang bertalu di malam minggu',
    instrumental: false,
    style: 'Dangdut Koplo, Upbeat',
    title: 'Malam Pantura',
    modelVersion: 'v4.0',
  };
  const [v1, v2] = buildGeneratedTrackPair(payload, 1700000000000);
  assert.notEqual(v1.id, v2.id);
  assert.equal(v1.title, 'Malam Pantura (v1)');
  assert.equal(v2.title, 'Malam Pantura (v2)');
  assert.equal(v1.synthPreset, 'koplo');
  assert.equal(v1.waveform.length, 48);
  assert.equal(v1.isCommunity, false);
  assert.equal(inferSynthPreset('Dangdut Koplo'), 'koplo');
});

test('buildExtendedTrack adds duration and extended lyrics section', () => {
  const [v1] = buildGeneratedTrackPair(
    {
      mode: 'simple',
      prompt: 'Lo-Fi santai hujan malam',
      lyrics: '',
      instrumental: false,
      style: '',
      title: '',
      modelVersion: 'v4.0',
    },
    1700000000100
  );
  const extended = buildExtendedTrack(v1, 1700000005000);
  assert.ok(extended.durationSec > v1.durationSec);
  assert.ok(extended.title.includes('(Extended)'));
  assert.ok(extended.lyrics.includes('[Outro — Extended]'));
  assert.equal(extended.parentTrackId, v1.id);
});

test('filterTracks filters by query, genre, and library tabs', () => {
  const [t1, t2] = buildGeneratedTrackPair(
    {
      mode: 'custom',
      prompt: '',
      lyrics: '',
      instrumental: true,
      style: 'Jazz, Acoustic',
      title: 'Kafe Senja',
      modelVersion: 'v3.5',
    },
    1700000000200
  );
  const likedT2 = { ...t2, isLiked: true };
  assert.equal(filterTracks([t1, likedT2], { query: 'kafe', libraryTab: 'liked' }).length, 1);
  assert.equal(filterTracks([t1, likedT2], { query: '', genreFilter: 'Jazz' }).length, 2);
  assert.equal(filterTracks([t1, likedT2], { query: '', genreFilter: 'Rock' }).length, 0);
});

test('filterTracks searches by title, style, and lyrics with optional scope', () => {
  const [lyricTrack] = buildGeneratedTrackPair(
    {
      mode: 'custom',
      prompt: '',
      lyrics: '[Verse]\nAspal basah memantulkan cahaya neon\n[Chorus]\nKita melaju sampai fajar',
      instrumental: false,
      style: 'Synthwave, Retrowave',
      title: 'Lampu Kota',
      modelVersion: 'v4.0',
    },
    1700000000300
  );
  const [instTrack] = buildGeneratedTrackPair(
    {
      mode: 'custom',
      prompt: '',
      lyrics: '',
      instrumental: true,
      style: 'Lo-Fi, Jazz',
      title: 'Kopi Pagi',
      modelVersion: 'v4.0',
    },
    1700000000400
  );
  const list = [lyricTrack, instTrack];

  // Match by lyrics in default 'all' scope
  assert.equal(filterTracks(list, { query: 'aspal basah' }).length, 1);
  assert.equal(filterTracks(list, { query: 'aspal basah' })[0].id, lyricTrack.id);

  // Scoped search: lyrics vs style vs title
  assert.equal(filterTracks(list, { query: 'aspal basah', searchScope: 'lyrics' }).length, 1);
  assert.equal(filterTracks(list, { query: 'aspal basah', searchScope: 'title' }).length, 0);
  assert.equal(filterTracks(list, { query: 'retrowave', searchScope: 'style' }).length, 1);
  assert.equal(filterTracks(list, { query: 'kopi', searchScope: 'title' }).length, 1);
  assert.equal(filterTracks(list, { query: 'kopi', searchScope: 'lyrics' }).length, 0);

  // Matched lyric excerpt skips section tags when a content line matches
  assert.equal(
    getMatchedLyricExcerpt(lyricTrack.lyrics, 'cahaya neon'),
    'Aspal basah memantulkan cahaya neon'
  );
  assert.equal(getMatchedLyricExcerpt(instTrack.lyrics, 'cahaya'), null);
});

test('playlist helpers add without duplicating and remove tracks cleanly', () => {
  const initial: Playlist[] = [
    { id: 'pl-1', name: 'Focus', description: '', trackIds: ['a'], createdAt: '' },
  ];
  const added = addTrackToPlaylistList(initial, 'pl-1', 'b');
  assert.deepEqual(added[0].trackIds, ['b', 'a']);
  const deduped = addTrackToPlaylistList(added, 'pl-1', 'b');
  assert.deepEqual(deduped[0].trackIds, ['b', 'a']);
  const removed = removeTrackFromPlaylistList(deduped, 'pl-1', 'a');
  assert.deepEqual(removed[0].trackIds, ['b']);
});

test('synthesizeTrackWavBytes produces a valid RIFF/WAVE PCM header and normalized waveform', () => {
  const wav = synthesizeTrackWavBytes('synthwave', 1234, 1, 8000);
  const riff = String.fromCharCode(wav[0], wav[1], wav[2], wav[3]);
  const wave = String.fromCharCode(wav[8], wav[9], wav[10], wav[11]);
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
  assert.equal(wav.length, 44 + 8000 * 2);

  const bars = generateWaveformBars(1234, 48);
  assert.equal(bars.length, 48);
  assert.ok(bars.every((b) => b >= 0.18 && b <= 1));
});
