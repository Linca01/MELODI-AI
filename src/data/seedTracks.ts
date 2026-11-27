import type { Playlist, Track } from '../types/music';
import { generateWaveformBars } from '../utils/wavEncoder';

export const INITIAL_CREDITS = 50;

export const SEED_TRACKS: Track[] = [
  {
    id: 'trk-seed-1',
    title: 'Neon Sudirman 1989',
    artist: 'Anda',
    prompt: 'Synthwave atmosferik dengan bass analog hangat untuk berkendara malam di Jakarta',
    style: 'Synthwave, Upbeat, Electronic',
    genres: ['Synthwave', 'Upbeat'],
    lyrics: `[Verse]
Lampu gedung tinggi membelah gerimis malam
Aspal basah memantulkan biru dan ungu pekat
Mesin melaju tenang menembus jalan lengang
Radio tua memutar nada dari masa silam

[Chorus]
Neon Sudirman menyala tanpa pernah padam
Kita berlari mengejar fajar yang perlahan datang
Detak synthesizer menjaga hati tetap terjaga
Di bawah langit kota yang selalu bercerita

[Bridge]
Putar lagi kaset ini sampai ujung jalan
Biarkan gemuruh bass membawa kebebasan`,
    instrumental: false,
    modelVersion: 'v4.0',
    durationSec: 164,
    coverUrl: '/src/assets/images/cover_midnight_synth_1795747380918.jpg',
    coverGradient: 'from-violet-900/90 via-indigo-950 to-fuchsia-950',
    likes: 42,
    isLiked: true,
    plays: 1280,
    createdAt: '2026-11-26T15:10:00.000Z',
    isCommunity: false,
    synthPreset: 'synthwave',
    seed: 4201,
    waveform: generateWaveformBars(4201, 48),
  },
  {
    id: 'trk-seed-2',
    title: 'Hujan di Jendela Kopi',
    artist: 'Anda',
    prompt: 'Beat Lo-Fi santai dengan suara vinyl hangat untuk fokus kerja larut malam',
    style: 'Lo-Fi, Acoustic, Sad',
    genres: ['Lo-Fi', 'Acoustic'],
    lyrics: '',
    instrumental: true,
    modelVersion: 'v4.0',
    durationSec: 138,
    coverUrl: '/src/assets/images/cover_senja_lofi_1795747383171.jpg',
    coverGradient: 'from-amber-900/80 via-stone-900 to-slate-950',
    likes: 29,
    isLiked: false,
    plays: 860,
    createdAt: '2026-11-26T14:20:00.000Z',
    isCommunity: false,
    synthPreset: 'lofi',
    seed: 1337,
    waveform: generateWaveformBars(1337, 48),
  },
  {
    id: 'trk-seed-2b',
    title: 'Senja Akustik Bandung',
    artist: 'Anda',
    prompt: 'Pop akustik hangat dengan petikan gitar fingerstyle dan vokal lembut suasana sore',
    style: 'Acoustic, Pop, Sad',
    genres: ['Acoustic', 'Pop'],
    lyrics: `[Verse]
Angin sore menyapu daun di pinggir jalan
Petikan gitar pelan mengiringi langkah pulang
Langit jingga perlahan berubah jadi ungu
Menyimpan cerita singkat tentang kita dulu

[Chorus]
Di senja Bandung melodi ini tercipta
Hangat dan jujur tanpa perlu banyak kata
Biarlah nada membawa tenang di dada
Sampai esok pagi kita bertemu lagi`,
    instrumental: false,
    modelVersion: 'v3.5',
    durationSec: 152,
    coverUrl: '/src/assets/images/cover_electric_rock_1795747384517.jpg',
    coverGradient: 'from-amber-900/80 via-zinc-900 to-slate-950',
    likes: 18,
    isLiked: false,
    plays: 540,
    createdAt: '2026-11-26T12:15:00.000Z',
    isCommunity: false,
    synthPreset: 'acoustic',
    seed: 6104,
    waveform: generateWaveformBars(6104, 48),
  },
  {
    id: 'trk-seed-3',
    title: 'Goyang Senja Pantura',
    artist: 'Raka Beat',
    prompt: 'Dangdut Koplo modern enerjik dengan kendang ketipung rancak dan synth festival',
    style: 'Dangdut Koplo, Upbeat',
    genres: ['Dangdut Koplo', 'Upbeat'],
    lyrics: `[Verse]
Lampu panggung mulai menyala terang
Suara kendang bikin kaki tak mau diam
Semua kawan berkumpul di depan panggung
Lupakan resah mari kita bernyanyi

[Chorus]
Ayo goyang senja sampai malam tiba
Irama koplo menyatukan semua rasa
Angkat tangan ikuti hentakan kendang
Hati riang bersama sampai pagi menjelang

[Bridge]
Tak dung tak melodi suling menyapa
Bikin suasana makin hangat dan meriah`,
    instrumental: false,
    modelVersion: 'v4.0',
    durationSec: 186,
    coverUrl: '/src/assets/images/cover_koplo_stage_1795747382926.jpg',
    coverGradient: 'from-orange-900/90 via-rose-950 to-purple-950',
    likes: 318,
    isLiked: true,
    plays: 9420,
    createdAt: '2026-11-26T11:45:00.000Z',
    isCommunity: true,
    synthPreset: 'koplo',
    seed: 7812,
    waveform: generateWaveformBars(7812, 48),
  },
  {
    id: 'trk-seed-4',
    title: 'Saksofon Pukul Dua',
    artist: 'Nadia Harmoni',
    prompt: 'Late night smoky jazz dengan saksofon tenor lembut dan walking upright bass',
    style: 'Jazz, Acoustic, Sad',
    genres: ['Jazz', 'Sad'],
    lyrics: `[Verse]
Di sudut ruang redup lampu kuning menyala
Denting gelas bertemu alunan nada rendah
Langkah waktu melambat saat saksofon berbisik
Menghidupkan kenangan di balik kabut tipis

[Chorus]
Pukul dua malam hanya ada musik dan rindu
Nada blues mengalir lembut menenangkan kalbu
Tak perlu kata panjang untuk menjelaskan rasa
Cukup biarkan harmoni berbicara apa adanya`,
    instrumental: false,
    modelVersion: 'v3.5',
    durationSec: 194,
    coverUrl: '/src/assets/images/cover_velvet_jazz_1795747383876.jpg',
    coverGradient: 'from-yellow-900/80 via-zinc-900 to-neutral-950',
    likes: 214,
    isLiked: false,
    plays: 5110,
    createdAt: '2026-11-25T21:15:00.000Z',
    isCommunity: true,
    synthPreset: 'jazz',
    seed: 5519,
    waveform: generateWaveformBars(5519, 48),
  },
  {
    id: 'trk-seed-5',
    title: 'Distorsi Langit Merah',
    artist: 'Karsa Studio',
    prompt: 'Alternative Rock dengan riff gitar tabung elektrik berkarakter dan drum arena megah',
    style: 'Rock, Upbeat, Pop',
    genres: ['Rock', 'Upbeat'],
    lyrics: `[Verse]
Ampli menyala hangat di ruang latihan sempit
Senar baja bergetar memecah sunyi sore
Tak ada lagi suara ragu yang menahan langkah
Saat hitungan keempat kita mulai melesat

[Chorus]
Di bawah langit merah kita bernyanyi lantang
Biarkan gema distorsi menembus batas awan
Takkan berhenti sebelum semua impian nyata
Malam ini panggung adalah milik kita semua`,
    instrumental: false,
    modelVersion: 'v4.0',
    durationSec: 172,
    coverUrl: '/src/assets/images/cover_electric_rock_1795747384517.jpg',
    coverGradient: 'from-red-900/80 via-zinc-900 to-slate-950',
    likes: 187,
    isLiked: false,
    plays: 4380,
    createdAt: '2026-11-25T17:40:00.000Z',
    isCommunity: true,
    synthPreset: 'rock',
    seed: 9024,
    waveform: generateWaveformBars(9024, 48),
  },
];

export const SEED_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-1',
    name: 'Late Night Coding',
    description: 'Synthwave dan Lo-Fi fokus kerja tanpa distraksi.',
    trackIds: ['trk-seed-1', 'trk-seed-2', 'trk-seed-4'],
    createdAt: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'pl-2',
    name: 'Energi Panggung',
    description: 'Pilihan beat tinggi untuk suasana ramai dan bersemangat.',
    trackIds: ['trk-seed-3', 'trk-seed-5'],
    createdAt: '2026-11-26T09:00:00.000Z',
  },
];
