import type {
  CreateSongPayload,
  Playlist,
  SynthPreset,
  Track,
  ValidationResult,
} from '../types/music';
import { generateWaveformBars } from './wavEncoder';

export const QUICK_GENRE_TAGS = [
  'Pop',
  'Lo-Fi',
  'Dangdut Koplo',
  'Rock',
  'Jazz',
  'Acoustic',
  'Synthwave',
  'Sad',
  'Upbeat',
] as const;

export const LYRIC_STRUCTURE_TAGS = [
  '[Verse]',
  '[Chorus]',
  '[Bridge]',
  '[Outro]',
] as const;

export const CREDITS_PER_GENERATION = 10;
export const CREDITS_PER_EXTEND = 5;

export const COVER_ART_LIBRARY = [
  {
    preset: 'synthwave' as SynthPreset,
    url: '/src/assets/images/cover_midnight_synth_1795747380918.jpg',
    gradient: 'from-violet-900/90 via-indigo-950 to-fuchsia-950',
  },
  {
    preset: 'lofi' as SynthPreset,
    url: '/src/assets/images/cover_senja_lofi_1795747383171.jpg',
    gradient: 'from-amber-900/80 via-stone-900 to-slate-950',
  },
  {
    preset: 'koplo' as SynthPreset,
    url: '/src/assets/images/cover_koplo_stage_1795747382926.jpg',
    gradient: 'from-orange-900/90 via-rose-950 to-purple-950',
  },
  {
    preset: 'jazz' as SynthPreset,
    url: '/src/assets/images/cover_velvet_jazz_1795747383876.jpg',
    gradient: 'from-yellow-900/80 via-zinc-900 to-neutral-950',
  },
  {
    preset: 'rock' as SynthPreset,
    url: '/src/assets/images/cover_electric_rock_1795747384517.jpg',
    gradient: 'from-red-900/80 via-zinc-900 to-slate-950',
  },
] as const;

const RANDOM_LYRIC_TEMPLATES: { title: string; style: string; lyrics: string }[] = [
  {
    title: 'Lampu Kota Tengah Malam',
    style: 'Synthwave, Upbeat, Pop',
    lyrics: `[Verse]
Lampu jalan memantul di kaca hujan
Langkah pelan menyusuri sudut malam
Detak synth mengalir di dalam kepala
Menghapus lelah cerita yang tertunda

[Chorus]
Kita melaju menembus cahaya neon
Meninggalkan bayang masa lalu yang redup
Biarkan irama membawa kita terbang
Sampai fajar menyapa langit yang terang

[Bridge]
Dengar denyut bass menggetarkan dada
Tak ada ragu saat malam milik kita`,
  },
  {
    title: 'Kopi Senja & Hujan',
    style: 'Lo-Fi, Acoustic, Sad',
    lyrics: `[Verse]
Rintik hujan mengetuk jendela kamar
Aroma kopi hangat perlahan menyebar
Catatan lama terbuka di atas meja
Mengingatkan tawa yang sempat kita jaga

[Chorus]
Di balik senja yang mulai meredup
Nada pelan menemani hati yang redup
Biarlah waktu berjalan tanpa tergesa
Menyimpan rindu dalam melodi sederhana

[Bridge]
Piringan hitam berputar tanpa suara
Hanya gerimis dan kenangan tersisa`,
  },
  {
    title: 'Joget Malam Pantura',
    style: 'Dangdut Koplo, Upbeat',
    lyrics: `[Verse]
Lampu panggung menyala terang benderang
Kendang bertalu bikin hati langsung senang
Lepaskan semua penat kerja seharian
Mari berkumpul goyang bersama kawan

[Chorus]
Tarik napas ayo kita goyang lagi
Ikuti irama koplo sampai pagi
Jangan diam saja ayo angkat tangan
Malam ini penuh tawa dan harapan

[Bridge]
Tak dung tak suara kendang menggema
Semua bergembira lupa segala duka`,
  },
  {
    title: 'Velvet Midnight Blues',
    style: 'Jazz, Acoustic, Sad',
    lyrics: `[Verse]
Asap tipis menari di bawah lampu redup
Suara saksofon mengalun lembut dan syahdu
Gelas terakhir berembun di sudut bar
Menanti langkahmu yang tak kunjung datang

[Chorus]
Malam berbisik lewat denting piano
Mengalir pelan di ruang yang sunyi
Meski bayangmu hanya tinggal gema
Nada ini tetap menyala untukmu

[Bridge]
Biarkan senar bass bercerita sendiri
Tentang janji yang tertinggal di dini hari`,
  },
];

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function validateCreatePayload(
  payload: CreateSongPayload,
  availableCredits: number
): ValidationResult {
  if (availableCredits < CREDITS_PER_GENERATION) {
    return {
      valid: false,
      error: `Kredit tidak cukup (butuh ${CREDITS_PER_GENERATION} credits). Gunakan tombol Isi Kredit di sidebar.`,
    };
  }

  if (payload.mode === 'simple') {
    if (!payload.prompt.trim()) {
      return {
        valid: false,
        error: 'Tuliskan deskripsi lagu terlebih dahulu sebelum membuat lagu.',
      };
    }
    return { valid: true };
  }

  // Custom mode
  if (!payload.style.trim()) {
    return {
      valid: false,
      error: 'Pilih atau ketik minimal satu Style of Music pada Custom Mode.',
    };
  }

  if (!payload.instrumental && !payload.lyrics.trim()) {
    return {
      valid: false,
      error: 'Isi kolom Lyrics, klik Generate Random Lyrics, atau aktifkan toggle Instrumental.',
    };
  }

  return { valid: true };
}

export function toggleStyleTag(currentStyle: string, tag: string): string {
  const tokens = currentStyle
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const normalizedTarget = tag.toLowerCase();
  const exists = tokens.some((t) => t.toLowerCase() === normalizedTarget);

  if (exists) {
    return tokens.filter((t) => t.toLowerCase() !== normalizedTarget).join(', ');
  }
  return [...tokens, tag].join(', ');
}

export function insertLyricStructureTag(currentLyrics: string, tag: string): string {
  const trimmed = currentLyrics.trimEnd();
  if (!trimmed) {
    return `${tag}\n`;
  }
  return `${trimmed}\n\n${tag}\n`;
}

export function pickRandomLyricsTemplate(currentLyrics: string, indexHint?: number) {
  if (typeof indexHint === 'number') {
    return RANDOM_LYRIC_TEMPLATES[Math.abs(indexHint) % RANDOM_LYRIC_TEMPLATES.length];
  }
  const candidates = RANDOM_LYRIC_TEMPLATES.filter((t) => t.lyrics.trim() !== currentLyrics.trim());
  const pool = candidates.length > 0 ? candidates : RANDOM_LYRIC_TEMPLATES;
  const pickIndex = Math.floor(Math.random() * pool.length);
  return pool[pickIndex];
}

export function inferSynthPreset(styleOrPrompt: string): SynthPreset {
  const text = styleOrPrompt.toLowerCase();
  if (text.includes('koplo') || text.includes('dangdut')) return 'koplo';
  if (text.includes('synth') || text.includes('cyber') || text.includes('neon') || text.includes('retro')) {
    return 'synthwave';
  }
  if (text.includes('lo-fi') || text.includes('lofi') || text.includes('chill') || text.includes('hujan')) {
    return 'lofi';
  }
  if (text.includes('jazz') || text.includes('blues') || text.includes('soul')) return 'jazz';
  if (text.includes('rock') || text.includes('metal') || text.includes('guitar')) return 'rock';
  if (text.includes('acoustic') || text.includes('folk') || text.includes('sad')) return 'acoustic';
  return 'pop';
}

export function parseGenres(styleText: string): string[] {
  const parsed = styleText
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean)
    .slice(0, 4);
  return parsed.length > 0 ? parsed : ['Pop', 'Electronic'];
}

export function pickCoverForPreset(preset: SynthPreset, variationOffset = 0) {
  const exactIndex = COVER_ART_LIBRARY.findIndex((item) => item.preset === preset);
  const baseIdx = exactIndex >= 0 ? exactIndex : 0;
  const chosen = COVER_ART_LIBRARY[(baseIdx + variationOffset) % COVER_ART_LIBRARY.length];
  return chosen;
}

export function deriveTitleFromPrompt(prompt: string): string {
  const clean = prompt
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .join(' ');
  if (!clean) return 'Untitled Melody';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/**
 * Creates 2 distinct track variations from a validated CreateSongPayload.
 */
export function buildGeneratedTrackPair(
  payload: CreateSongPayload,
  nowTimestamp = Date.now()
): [Track, Track] {
  const effectiveStyle =
    payload.mode === 'custom'
      ? payload.style.trim()
      : extractStyleFromSimplePrompt(payload.prompt);
  const preset = inferSynthPreset(`${effectiveStyle} ${payload.prompt}`);
  const genres = parseGenres(effectiveStyle);
  const baseTitle =
    payload.mode === 'custom' && payload.title.trim()
      ? payload.title.trim()
      : deriveTitleFromPrompt(payload.prompt || effectiveStyle);

  const generatedLyrics = payload.instrumental
    ? ''
    : payload.mode === 'custom' && payload.lyrics.trim()
      ? payload.lyrics.trim()
      : buildLyricsFromSimplePrompt(payload.prompt, baseTitle);

  const effectivePrompt =
    payload.mode === 'simple'
      ? payload.prompt.trim()
      : `${baseTitle} — ${effectiveStyle}${payload.instrumental ? ' (Instrumental)' : ''}`;

  const variations = [0, 1].map((idx) => {
    const seed = (nowTimestamp % 100000) + idx * 733 + baseTitle.length * 19;
    const cover = pickCoverForPreset(preset, idx === 0 ? 0 : 1);
    const durationSec = 112 + ((seed + idx * 29) % 48); // ~1:52 to 2:40
    const track: Track = {
      id: `trk-${nowTimestamp}-${idx + 1}`,
      title: `${baseTitle} (v${idx + 1})`,
      artist: 'Anda',
      prompt: effectivePrompt,
      style: effectiveStyle,
      genres,
      lyrics: generatedLyrics,
      instrumental: payload.instrumental,
      modelVersion: payload.modelVersion,
      durationSec,
      coverUrl: cover.url,
      coverGradient: cover.gradient,
      likes: 0,
      isLiked: false,
      plays: 1,
      createdAt: new Date(nowTimestamp).toISOString(),
      isCommunity: false,
      synthPreset: preset,
      seed,
      waveform: generateWaveformBars(seed, 48),
    };
    return track;
  });

  return [variations[0], variations[1]];
}

export function buildExtendedTrack(source: Track, nowTimestamp = Date.now()): Track {
  const seed = source.seed + 409 + (nowTimestamp % 997);
  const addedSeconds = 60 + (seed % 32);
  const extendedLyrics = source.instrumental
    ? ''
    : `${source.lyrics.trim()}\n\n[Outro — Extended]\nMelodi berlanjut membawa gema malam\nMenutup kisah dengan harmoni yang dalam`;

  return {
    ...source,
    id: `trk-ext-${nowTimestamp}`,
    title: source.title.includes('(Extended)') ? source.title : `${source.title} (Extended)`,
    durationSec: source.durationSec + addedSeconds,
    lyrics: extendedLyrics,
    likes: 0,
    isLiked: false,
    plays: 1,
    createdAt: new Date(nowTimestamp).toISOString(),
    isCommunity: false,
    isExtended: true,
    parentTrackId: source.id,
    seed,
    waveform: generateWaveformBars(seed, 48),
  };
}

export function extractStyleFromSimplePrompt(prompt: string): string {
  const lower = prompt.toLowerCase();
  const matched = QUICK_GENRE_TAGS.filter((tag) => lower.includes(tag.toLowerCase()));
  if (matched.length > 0) {
    return matched.join(', ');
  }
  if (lower.includes('malam') || lower.includes('neon') || lower.includes('retro')) {
    return 'Synthwave, Electronic';
  }
  if (lower.includes('santai') || lower.includes('hujan') || lower.includes('kopi')) {
    return 'Lo-Fi, Acoustic';
  }
  if (lower.includes('joget') || lower.includes('pesta') || lower.includes('goyang')) {
    return 'Dangdut Koplo, Upbeat';
  }
  return 'Pop, Melodic, Modern';
}

function buildLyricsFromSimplePrompt(prompt: string, title: string): string {
  const snippet = prompt.trim().slice(0, 72);
  return `[Verse]
${title} mengalun di ruang sunyi
Membawa rasa dari cerita hari ini
${snippet || 'Irama lembut berpadu dalam harmoni'}

[Chorus]
Biarkan nada ini terus bergema
Mengisi malam dengan warna berbeda
Satu melodi yang selalu terasa nyata
Sampai cahaya pagi menyapa kita

[Bridge]
Pelan namun pasti detak musik mengalir
Menyimpan kenangan yang tak pernah berakhir`;
}

export type SearchScope = 'all' | 'title' | 'style' | 'lyrics';

export function getMatchedLyricExcerpt(lyrics: string, query: string): string | null {
  const q = query.trim().toLowerCase();
  if (!q || !lyrics.trim()) return null;

  const lines = lyrics
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const nonTagMatch = lines.find(
    (line) => !/^\[.+\]$/.test(line) && line.toLowerCase().includes(q)
  );
  if (nonTagMatch) return nonTagMatch;

  const anyMatch = lines.find((line) => line.toLowerCase().includes(q));
  return anyMatch ?? null;
}

export function filterTracks(
  tracks: Track[],
  options: {
    query: string;
    searchScope?: SearchScope;
    genreFilter?: string;
    libraryTab?: 'all' | 'liked' | 'instrumental';
    onlyMine?: boolean;
    onlyCommunity?: boolean;
  }
): Track[] {
  const q = options.query.trim().toLowerCase();
  const scope: SearchScope = options.searchScope ?? 'all';
  const gf = options.genreFilter && options.genreFilter !== 'All' ? options.genreFilter.toLowerCase() : '';

  return tracks.filter((track) => {
    if (options.onlyMine && track.isCommunity) return false;
    if (options.onlyCommunity && !track.isCommunity) return false;
    if (options.libraryTab === 'liked' && !track.isLiked) return false;
    if (options.libraryTab === 'instrumental' && !track.instrumental) return false;

    if (gf) {
      const styleHaystack = `${track.style} ${track.genres.join(' ')}`.toLowerCase();
      if (!styleHaystack.includes(gf)) return false;
    }

    if (q) {
      const titleMatch = track.title.toLowerCase().includes(q);
      const styleMatch = `${track.style} ${track.genres.join(' ')}`.toLowerCase().includes(q);
      const lyricsMatch = track.lyrics.toLowerCase().includes(q);

      if (scope === 'title' && !titleMatch) return false;
      if (scope === 'style' && !styleMatch) return false;
      if (scope === 'lyrics' && !lyricsMatch) return false;

      if (scope === 'all') {
        const extraMatch = `${track.artist} ${track.prompt}`.toLowerCase().includes(q);
        if (!titleMatch && !styleMatch && !lyricsMatch && !extraMatch) {
          return false;
        }
      }
    }

    return true;
  });
}

export function addTrackToPlaylistList(
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    if (pl.trackIds.includes(trackId)) return pl;
    return { ...pl, trackIds: [trackId, ...pl.trackIds] };
  });
}

export function removeTrackFromPlaylistList(
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    return { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) };
  });
}
