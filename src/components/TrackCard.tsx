import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Disc3,
  Download,
  FileText,
  GitBranchPlus,
  Heart,
  ListPlus,
  MoreHorizontal,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import type { DownloadFormat, Playlist, Track } from '../types/music';
import { formatDuration } from '../utils/musicLogic';

interface TrackCardProps {
  track: Track;
  isActive: boolean;
  isPlaying: boolean;
  playlists: Playlist[];
  onTogglePlay: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onExtend: (track: Track) => void;
  onDownload: (track: Track, format: DownloadFormat) => void;
  onCopyPrompt: (track: Track) => void;
  onDelete: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onOpenLyrics: (track: Track) => void;
  isExtending: boolean;
  matchedLyric?: string | null;
}

export function TrackCard({
  track,
  isActive,
  isPlaying,
  playlists,
  onTogglePlay,
  onToggleLike,
  onExtend,
  onDownload,
  onCopyPrompt,
  onDelete,
  onAddToPlaylist,
  onOpenLyrics,
  isExtending,
  matchedLyric,
}: TrackCardProps) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const downloadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
      if (downloadRef.current && !downloadRef.current.contains(event.target as Node)) {
        setDownloadMenuOpen(false);
      }
    };
    if (menuOpen || downloadMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen, downloadMenuOpen]);

  return (
    <article
      data-testid="track-card"
      className={`group relative flex items-center gap-4 rounded-xl border p-3.5 transition-colors duration-150 ${
        isActive
          ? 'bg-[#1B1B26] border-[#7C3AED]/50'
          : 'bg-[#16161E] border-white/[0.07] hover:bg-[#1A1A24] hover:border-white/[0.13]'
      }`}
    >
      {/* Cover Art + Play/Pause Button */}
      <button
        type="button"
        onClick={() => onTogglePlay(track)}
        aria-label={isActive && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#0B0B0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
      >
        {!imgError ? (
          <img
            src={track.coverUrl}
            alt={`Sampul album ${track.title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${track.coverGradient}`}
          >
            <Disc3 className="h-6 w-6 text-white/80" aria-hidden="true" />
          </div>
        )}

        <span
          className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity duration-150 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0B0B0F] shadow-sm">
            {isActive && isPlaying ? (
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
            )}
          </span>
        </span>
      </button>

      {/* Track Info & Unboxed Metadata */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTogglePlay(track)}
            className="truncate text-left text-[15px] font-semibold text-white hover:text-[#C4B5FD] transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {track.title}
          </button>
          {isActive && isPlaying && (
            <span
              aria-label="Sedang diputar"
              className="inline-flex items-end gap-[2px] h-3 shrink-0"
            >
              <span className="w-[2px] h-2 bg-[#A78BFA] animate-bounce" />
              <span className="w-[2px] h-3 bg-[#EC4899] animate-bounce [animation-delay:120ms]" />
              <span className="w-[2px] h-1.5 bg-[#6366F1] animate-bounce [animation-delay:240ms]" />
            </span>
          )}
        </div>

        {/* Clean Unboxed Metadata Row (Zero-Pill Discipline) */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
          <span className="truncate max-w-[180px] text-zinc-300">
            {track.genres.join(', ')}
          </span>
          <span aria-hidden="true" className="text-zinc-600">·</span>
          <span className="font-mono tabular-nums text-zinc-400">
            {formatDuration(track.durationSec)}
          </span>
          <span aria-hidden="true" className="text-zinc-600">·</span>
          <span className="font-mono text-[11px] text-zinc-500">
            {track.modelVersion}
          </span>
          {track.instrumental && (
            <>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-400">Instrumental</span>
            </>
          )}
          {track.isCommunity && (
            <>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-500">oleh {track.artist}</span>
            </>
          )}
        </div>

        {matchedLyric ? (
          <p className="mt-1.5 line-clamp-1 text-xs text-[#C4B5FD]">
            <span className="text-zinc-500">Lirik: </span>
            “{matchedLyric}”
          </p>
        ) : (
          <p className="mt-1.5 line-clamp-1 text-xs text-zinc-500">
            {track.prompt}
          </p>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Like Button */}
        <button
          type="button"
          onClick={() => onToggleLike(track.id)}
          aria-pressed={track.isLiked}
          aria-label={track.isLiked ? `Batal suka ${track.title}` : `Sukai ${track.title}`}
          className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
            track.isLiked
              ? 'text-rose-400 bg-rose-500/10 hover:bg-rose-500/15'
              : 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${track.isLiked ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
          <span className="font-mono tabular-nums hidden sm:inline">
            {track.likes}
          </span>
        </button>

        {/* Extend Song Button */}
        <button
          type="button"
          disabled={isExtending}
          onClick={() => onExtend(track)}
          aria-label={`Perpanjang lagu ${track.title}`}
          title="Extend lagu (+1 menit, 5 credits)"
          className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          <GitBranchPlus className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
          <span>Extend</span>
        </button>

        {/* Download Dropdown (MP3 / WAV) */}
        <div className="relative" ref={downloadRef}>
          <button
            type="button"
            onClick={() => {
              setDownloadMenuOpen((prev) => !prev);
              setMenuOpen(false);
            }}
            aria-expanded={downloadMenuOpen}
            aria-label={`Unduh audio ${track.title}`}
            title="Download MP3 / WAV"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </button>

          {downloadMenuOpen && (
            <div
              role="menu"
              aria-label={`Pilihan unduhan untuk ${track.title}`}
              className="absolute right-0 top-10 z-30 w-40 rounded-xl border border-white/[0.12] bg-[#1D1D28] p-1.5 shadow-xl"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDownload(track, 'mp3');
                  setDownloadMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
              >
                <span>Download MP3</span>
                <span className="font-mono text-[10px] text-zinc-500">320k</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDownload(track, 'wav');
                  setDownloadMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
              >
                <span>Download WAV</span>
                <span className="font-mono text-[10px] text-zinc-500">PCM</span>
              </button>
            </div>
          )}
        </div>

        {/* 3-Dot More Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setDownloadMenuOpen(false);
            }}
            aria-expanded={menuOpen}
            aria-label={`Opsi lainnya untuk ${track.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label={`Menu opsi ${track.title}`}
              className="absolute right-0 top-10 z-30 w-52 rounded-xl border border-white/[0.12] bg-[#1D1D28] p-1.5 shadow-xl"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenLyrics(track);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
              >
                <FileText className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>Lihat Lirik & Detail</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onExtend(track);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08] sm:hidden"
              >
                <GitBranchPlus className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                <span>Extend Lagu</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCopyPrompt(track);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
              >
                <Copy className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>Copy Prompt</span>
              </button>

              {playlists.length > 0 && (
                <div className="my-1 border-t border-white/[0.08] pt-1">
                  <span className="block px-3 py-1 text-[11px] font-medium text-zinc-500">
                    Tambah ke Playlist
                  </span>
                  {playlists.map((pl) => {
                    const alreadyIn = pl.trackIds.includes(track.id);
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        role="menuitem"
                        disabled={alreadyIn}
                        onClick={() => {
                          onAddToPlaylist(pl.id, track.id);
                          setMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.08] disabled:opacity-45"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <ListPlus className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                          <span className="truncate">{pl.name}</span>
                        </span>
                        {alreadyIn && <span className="text-[10px] text-zinc-500">Ada</span>}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="my-1 border-t border-white/[0.08] pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onDelete(track.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
