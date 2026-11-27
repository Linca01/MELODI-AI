import { Copy, Disc3, GitBranchPlus, Music2, Pause, Play, X } from 'lucide-react';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/musicLogic';

interface LyricsDrawerProps {
  track: Track | null;
  open: boolean;
  isPlaying: boolean;
  isActiveTrack: boolean;
  onClose: () => void;
  onTogglePlay: (track: Track) => void;
  onCopyPrompt: (track: Track) => void;
  onExtend: (track: Track) => void;
}

export function LyricsDrawer({
  track,
  open,
  isPlaying,
  isActiveTrack,
  onClose,
  onTogglePlay,
  onCopyPrompt,
  onExtend,
}: LyricsDrawerProps) {
  if (!open || !track) return null;

  const lines = track.lyrics ? track.lyrics.split('\n') : [];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Lirik lagu ${track.title}`}
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#111118] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-white">
              Lirik & Detail Lagu
            </h2>
            <p className="text-xs text-zinc-500">
              {track.modelVersion} · {formatDuration(track.durationSec)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel lirik"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Track Summary */}
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#16161E]">
              <img
                src={track.coverUrl}
                alt={`Sampul ${track.title}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-white leading-snug">
                {track.title}
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                {track.genres.join(', ')} · oleh {track.artist}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onTogglePlay(track)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0B0B0F] hover:bg-zinc-200 whitespace-nowrap"
                >
                  {isActiveTrack && isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onExtend(track)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#16161E] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
                >
                  <GitBranchPlus className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span>Extend</span>
                </button>
              </div>
            </div>
          </div>

          {/* Prompt Info */}
          <div className="rounded-xl border border-white/[0.08] bg-[#16161E] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">
                Prompt & Style
              </span>
              <button
                type="button"
                onClick={() => onCopyPrompt(track)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C4B5FD] hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Prompt</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-zinc-200 leading-relaxed">
              {track.prompt}
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              Style: {track.style}
            </p>
          </div>

          {/* Lyrics Body */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-400 mb-3">
              Struktur & Lirik
            </h4>
            {track.instrumental || lines.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#16161E]/60 px-5 py-8 text-center">
                <Music2 className="mx-auto h-7 w-7 text-zinc-600" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-medium text-zinc-200">
                  Trek Instrumental
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Lagu ini dibuat tanpa vokal sehingga tidak memiliki lirik tertulis.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5 rounded-xl border border-white/[0.07] bg-[#16161E] p-4">
                {lines.map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) {
                    return <div key={i} className="h-2.5" aria-hidden="true" />;
                  }
                  const isSectionTag = /^\[.+\]$/.test(trimmed);
                  if (isSectionTag) {
                    return (
                      <p
                        key={i}
                        className="font-mono text-xs font-semibold text-[#A78BFA] pt-1"
                      >
                        {trimmed}
                      </p>
                    );
                  }
                  return (
                    <p
                      key={i}
                      className="text-sm text-zinc-100 leading-relaxed"
                    >
                      {trimmed}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Attribution */}
        <div className="border-t border-white/[0.08] px-5 py-3 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
            MelodiAI Studio Audio
          </span>
          <span className="font-mono tabular-nums">{track.plays.toLocaleString('id-ID')} putar</span>
        </div>
      </aside>
    </div>
  );
}
