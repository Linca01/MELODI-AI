import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  FileText,
  Keyboard,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/musicLogic';
import { getOrCreateTrackAudioUrl } from '../utils/wavEncoder';
import { getOrCreateAudioAnalyser, resumeAudioContext } from '../utils/audioAnalyser';
import type { RepeatMode } from '../utils/playbackQueue';
import { FrequencyVisualizer } from './FrequencyVisualizer';

interface AudioPlayerBarProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onTrackEnded: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: RepeatMode;
  onCycleRepeat: () => void;
  volume: number;
  isMuted: boolean;
  onVolumeChange: (nextVolume: number) => void;
  onToggleMute: () => void;
  lyricsOpen: boolean;
  onToggleLyrics: () => void;
  shortcutsOpen: boolean;
  onToggleShortcuts: () => void;
  canPrevNext: boolean;
}

export function AudioPlayerBar({
  track,
  isPlaying,
  onTogglePlayPause,
  onPrevious,
  onNext,
  onTrackEnded,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onCycleRepeat,
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
  lyricsOpen,
  onToggleLyrics,
  shortcutsOpen,
  onToggleShortcuts,
  canPrevNext,
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [imgError, setImgError] = useState(false);

  const assignAudioRef = (node: HTMLAudioElement | null) => {
    audioRef.current = node;
    setAudioElement(node);
  };

  // Load synthesized WAV audio URL whenever active track changes
  useEffect(() => {
    setImgError(false);
    const audio = audioRef.current;
    if (!audio || !track) return;

    const blobUrl = getOrCreateTrackAudioUrl(
      track.id,
      track.synthPreset,
      track.seed,
      track.durationSec
    );
    audio.src = blobUrl;
    audio.currentTime = 0;
    setCurrentTime(0);
    setAudioDuration(0);

    if (isPlaying) {
      audio.play().catch(() => {
        // Autoplay may be blocked before user gesture; state remains safe
      });
    }
  }, [track?.id]);

  // Sync play/pause state with <audio> and resume Web Audio API context
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (isPlaying) {
      const bundle = getOrCreateAudioAnalyser(audio);
      void resumeAudioContext(bundle);
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, track?.id]);

  // Sync volume & mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const effectiveDuration = audioDuration > 0 ? audioDuration : track ? 20 : 0;
  const progressRatio =
    effectiveDuration > 0 ? Math.min(1, Math.max(0, currentTime / effectiveDuration)) : 0;

  // Map playback progress to display song duration so UI matches track metadata smoothly
  const displayTotalSec = track?.durationSec ?? 0;
  const displayElapsedSec = Math.round(progressRatio * displayTotalSec);

  const handleSeekRatio = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    const audio = audioRef.current;
    if (!audio || effectiveDuration <= 0) return;
    const nextTime = clamped * effectiveDuration;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const clickRatio = (e.clientX - rect.left) / rect.width;
    handleSeekRatio(clickRatio);
  };

  return (
    <footer
      aria-label="Pemutar Audio"
      className="sticky bottom-0 z-40 h-16 sm:h-[76px] shrink-0 border-t border-white/[0.1] bg-[#12121A]/95 backdrop-blur-md px-3 sm:px-5"
    >
      <audio
        ref={assignAudioRef}
        preload="auto"
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) {
            setAudioDuration(dur);
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onEnded={(e) => {
          if (repeatMode === 'one') {
            e.currentTarget.currentTime = 0;
            setCurrentTime(0);
            e.currentTarget.play().catch(() => {});
            return;
          }
          onTrackEnded();
        }}
      />

      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 sm:gap-5">
        {/* Left: Active Track Thumbnail, Info & Live Frequency Visualizer */}
        <div className="flex min-w-0 flex-1 sm:flex-initial sm:w-[230px] lg:w-auto items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#16161E] border border-white/[0.08]">
            {track && !imgError ? (
              <img
                src={track.coverUrl}
                alt={`Sampul ${track.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#1A1A26] text-zinc-500">
                <Disc3 className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 lg:w-[170px] xl:w-[195px] lg:flex-initial">
            <p
              data-testid="player-track-title"
              className="truncate text-sm font-semibold text-white"
            >
              {track ? track.title : 'Pilih lagu untuk diputar'}
            </p>
            <p className="truncate text-xs text-zinc-400">
              {track ? `${track.genres.join(', ')} · ${track.modelVersion}` : 'MelodiAI Studio'}
            </p>
          </div>

          <FrequencyVisualizer
            audioElement={audioElement}
            isPlaying={isPlaying}
            isMuted={isMuted || volume === 0}
            trackId={track?.id ?? null}
          />
        </div>

        {/* Center: Playback Controls + Interactive Waveform Progress */}
        <div className="flex flex-initial sm:flex-1 max-w-xl flex-col items-center justify-center gap-1.5">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onToggleShuffle}
              disabled={!track || !canPrevNext}
              aria-pressed={isShuffle}
              aria-label={isShuffle ? 'Matikan acak urutan lagu' : 'Aktifkan acak urutan lagu'}
              title={isShuffle ? 'Acak aktif (S)' : 'Acak urutan lagu (S)'}
              className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 ${
                isShuffle
                  ? 'bg-[#7C3AED]/20 text-[#C4B5FD] hover:bg-[#7C3AED]/30'
                  : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPrevious}
              disabled={!track || !canPrevNext}
              aria-label="Lagu sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-35 transition-colors"
            >
              <SkipBack className="h-4 w-4 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              disabled={!track}
              aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0B0B0F] hover:bg-zinc-200 disabled:opacity-40 transition-transform active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!track || !canPrevNext}
              aria-label="Lagu berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-35 transition-colors"
            >
              <SkipForward className="h-4 w-4 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              disabled={!track}
              aria-pressed={repeatMode !== 'off'}
              data-repeat-mode={repeatMode}
              aria-label={
                repeatMode === 'off'
                  ? 'Mode ulangi: Mati'
                  : repeatMode === 'all'
                    ? 'Mode ulangi: Semua lagu'
                    : 'Mode ulangi: Satu lagu'
              }
              title={
                repeatMode === 'off'
                  ? 'Ulangi: Mati (R)'
                  : repeatMode === 'all'
                    ? 'Ulangi: Semua lagu (R)'
                    : 'Ulangi: Satu lagu (R)'
              }
              className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 ${
                repeatMode !== 'off'
                  ? 'bg-[#7C3AED]/20 text-[#C4B5FD] hover:bg-[#7C3AED]/30'
                  : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-3.5 w-3.5 text-[#F472B6]" aria-hidden="true" />
              ) : (
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Interactive Waveform Scrubber (visible sm+) */}
          <div className="hidden sm:flex w-full items-center gap-2.5">
            <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
              {formatDuration(displayElapsedSec)}
            </span>

            <div className="relative flex-1 h-5 flex items-center">
              {/* Clickable visual waveform bars */}
              <div
                onClick={handleWaveformClick}
                aria-hidden="true"
                className="flex h-full w-full cursor-pointer items-center gap-[2px]"
              >
                {(track?.waveform ?? Array.from({ length: 48 }, () => 0.35)).map(
                  (height, idx, arr) => {
                    const barRatio = idx / Math.max(1, arr.length - 1);
                    const isFilled = barRatio <= progressRatio;
                    return (
                      <span
                        key={idx}
                        className={`flex-1 rounded-full transition-colors duration-100 ${
                          isFilled
                            ? 'bg-gradient-to-t from-[#7C3AED] to-[#EC4899]'
                            : 'bg-white/[0.16]'
                        }`}
                        style={{ height: `${Math.round(height * 100)}%` }}
                      />
                    );
                  }
                )}
              </div>

              {/* Accessible keyboard scrubber overlay */}
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progressRatio * 1000)}
                disabled={!track}
                aria-label="Posisi pemutaran lagu"
                onChange={(e) => handleSeekRatio(Number(e.target.value) / 1000)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100"
              />
            </div>

            <span className="w-9 font-mono text-[11px] tabular-nums text-zinc-400">
              {formatDuration(displayTotalSec)}
            </span>
          </div>
        </div>

        {/* Right: Volume Control + Lyrics & Shortcuts Buttons */}
        <div className="flex items-center justify-end gap-2 sm:w-[240px] lg:w-[270px] shrink-0">
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              title={isMuted || volume === 0 ? 'Nyalakan suara (M)' : 'Bisukan suara (M)'}
              aria-label={isMuted || volume === 0 ? 'Nyalakan suara' : 'Bisukan suara'}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              aria-label="Kontrol volume"
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="studio-range w-20 cursor-pointer"
            />
          </div>

          <button
            type="button"
            disabled={!track}
            onClick={onToggleLyrics}
            title="Lirik lagu (L)"
            aria-expanded={lyricsOpen}
            aria-label="Tampilkan atau sembunyikan lirik lagu"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${
              lyricsOpen
                ? 'border-[#7C3AED]/70 bg-[#7C3AED]/20 text-white'
                : 'border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Lyrics</span>
          </button>

          <button
            type="button"
            onClick={onToggleShortcuts}
            title="Pintasan keyboard (?)"
            aria-expanded={shortcutsOpen}
            aria-label="Pintasan keyboard"
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0 ${
              shortcutsOpen
                ? 'border-[#7C3AED]/70 bg-[#7C3AED]/20 text-white'
                : 'border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
