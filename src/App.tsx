/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Disc3, Menu, Zap } from 'lucide-react';
import type {
  CreateSongPayload,
  DownloadFormat,
  GeneratingJob,
  NavSection,
  Playlist,
  Track,
} from './types/music';
import {
  INITIAL_CREDITS,
  SEED_PLAYLISTS,
  SEED_TRACKS,
} from './data/seedTracks';
import { musicApi } from './services/musicApi';
import {
  CREDITS_PER_EXTEND,
  CREDITS_PER_GENERATION,
  addTrackToPlaylistList,
  deriveTitleFromPrompt,
  removeTrackFromPlaylistList,
  validateCreatePayload,
} from './utils/musicLogic';
import { Sidebar } from './components/Sidebar';
import { CreatePanel } from './components/CreatePanel';
import { TrackFeed } from './components/TrackFeed';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { LyricsDrawer } from './components/LyricsDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { clampVolume } from './utils/shortcuts';
import {
  downloadExportedPlaylist,
  type PlaylistExportFormat,
} from './utils/playlistExport';
import {
  buildShuffledOrder,
  cycleRepeatMode,
  resolveStepTrack,
  syncShuffledOrder,
  type RepeatMode,
} from './utils/playbackQueue';

const INITIAL_FORM: CreateSongPayload = {
  mode: 'simple',
  prompt: '',
  lyrics: '',
  instrumental: false,
  style: 'Synthwave, Upbeat',
  title: '',
  modelVersion: 'v4.0',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('create');
  const [tracks, setTracks] = useState<Track[]>(SEED_TRACKS);
  const [playlists, setPlaylists] = useState<Playlist[]>(SEED_PLAYLISTS);
  const [credits, setCredits] = useState<number>(INITIAL_CREDITS);
  const [form, setForm] = useState<CreateSongPayload>(INITIAL_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [generatingJob, setGeneratingJob] = useState<GeneratingJob | null>(null);
  const [extendingTrackId, setExtendingTrackId] = useState<string | null>(null);

  const [activeTrackId, setActiveTrackId] = useState<string | null>(
    SEED_TRACKS[0]?.id ?? null
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([]);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [lyricsTrackId, setLyricsTrackId] = useState<string | null>(null);
  const [lyricsOpen, setLyricsOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2800);
  }, []);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) ?? null,
    [tracks, activeTrackId]
  );

  const lyricsTrack = useMemo(() => {
    if (lyricsTrackId) {
      return tracks.find((t) => t.id === lyricsTrackId) ?? activeTrack;
    }
    return activeTrack;
  }, [tracks, lyricsTrackId, activeTrack]);

  const mySongsCount = useMemo(
    () => tracks.filter((t) => !t.isCommunity).length,
    [tracks]
  );

  const handleFormChange = useCallback(
    (updater: (prev: CreateSongPayload) => CreateSongPayload) => {
      setForm(updater);
      setValidationError(null);
    },
    []
  );

  const handleCreateSong = async () => {
    if (generatingJob) return;

    const validation = validateCreatePayload(form, credits);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Periksa kembali input lagu.');
      return;
    }

    setValidationError(null);
    setCredits((prev) => Math.max(0, prev - CREDITS_PER_GENERATION));

    const previewTitle =
      form.mode === 'custom' && form.title.trim()
        ? form.title.trim()
        : deriveTitleFromPrompt(form.prompt || form.style);

    setGeneratingJob({
      id: `job-${Date.now()}`,
      title: previewTitle,
      style: form.style,
      modelVersion: form.modelVersion,
      count: 2,
    });

    try {
      const [var1, var2] = await musicApi.generateSongs(form);
      setTracks((prev) => [var1, var2, ...prev]);
      setActiveTrackId(var1.id);
      showToast(`2 variasi "${previewTitle}" berhasil dibuat`);
    } finally {
      setGeneratingJob(null);
    }
  };

  const handleTogglePlay = useCallback(
    (track: Track) => {
      if (activeTrackId === track.id) {
        setIsPlaying((prev) => !prev);
      } else {
        setActiveTrackId(track.id);
        setIsPlaying(true);
      }
    },
    [activeTrackId]
  );

  const handleTogglePlayPause = useCallback(() => {
    if (!activeTrack) return;
    setIsPlaying((prev) => !prev);
  }, [activeTrack]);

  const linearTrackIds = useMemo(() => tracks.map((t) => t.id), [tracks]);

  // Keep shuffled queue synced whenever tracks are added or deleted
  useEffect(() => {
    if (!isShuffle) return;
    setShuffledOrder((prev) =>
      syncShuffledOrder(prev, linearTrackIds, activeTrackId)
    );
  }, [isShuffle, linearTrackIds, activeTrackId]);

  const orderedTrackIds = useMemo(
    () => (isShuffle && shuffledOrder.length > 0 ? shuffledOrder : linearTrackIds),
    [isShuffle, shuffledOrder, linearTrackIds]
  );

  const handleToggleShuffle = useCallback(() => {
    setIsShuffle((prev) => {
      const next = !prev;
      if (next) {
        setShuffledOrder(buildShuffledOrder(linearTrackIds, activeTrackId));
        showToast('Urutan acak (Shuffle) aktif');
      } else {
        setShuffledOrder([]);
        showToast('Urutan acak (Shuffle) dimatikan');
      }
      return next;
    });
  }, [linearTrackIds, activeTrackId, showToast]);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next = cycleRepeatMode(prev);
      const label =
        next === 'off'
          ? 'Mode ulangi dimatikan'
          : next === 'all'
            ? 'Ulangi semua lagu aktif'
            : 'Ulangi satu lagu aktif';
      showToast(label);
      return next;
    });
  }, [showToast]);

  const handleStepTrack = useCallback(
    (direction: -1 | 1, isAutoAdvance = false) => {
      const resolution = resolveStepTrack({
        orderedTrackIds,
        activeTrackId,
        direction,
        repeatMode,
        isAutoAdvance,
      });

      if (resolution.shouldStop) {
        setIsPlaying(false);
        return;
      }

      if (resolution.nextTrackId) {
        setActiveTrackId(resolution.nextTrackId);
        setIsPlaying(true);
      }
    },
    [orderedTrackIds, activeTrackId, repeatMode]
  );

  const handleTrackEnded = useCallback(() => {
    handleStepTrack(1, true);
  }, [handleStepTrack]);

  const handleToggleLike = useCallback((trackId: string) => {
    setTracks((prev) =>
      prev.map((track) => {
        if (track.id !== trackId) return track;
        const nextLiked = !track.isLiked;
        return {
          ...track,
          isLiked: nextLiked,
          likes: Math.max(0, track.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  }, []);

  const handleExtendTrack = async (track: Track) => {
    if (generatingJob || extendingTrackId) return;
    if (credits < CREDITS_PER_EXTEND) {
      showToast(`Butuh ${CREDITS_PER_EXTEND} credits untuk Extend lagu.`);
      return;
    }

    setCredits((prev) => Math.max(0, prev - CREDITS_PER_EXTEND));
    setExtendingTrackId(track.id);
    setGeneratingJob({
      id: `ext-${Date.now()}`,
      title: track.title,
      style: track.style,
      modelVersion: track.modelVersion,
      count: 1,
      isExtend: true,
    });

    try {
      const extended = await musicApi.extendSong(track);
      setTracks((prev) => [extended, ...prev]);
      setActiveTrackId(extended.id);
      showToast(`"${extended.title}" selesai diperpanjang`);
    } finally {
      setExtendingTrackId(null);
      setGeneratingJob(null);
    }
  };

  const handleDownloadTrack = useCallback(
    (track: Track, format: DownloadFormat) => {
      musicApi.downloadTrackFile(track, format);
      showToast(`Mengunduh ${track.title}.${format}`);
    },
    [showToast]
  );

  const handleCopyPrompt = useCallback(
    (track: Track) => {
      const promptBundle = `${track.prompt} | Style: ${track.style}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(promptBundle).catch(() => {});
      }
      showToast('Prompt lagu disalin ke clipboard');
    },
    [showToast]
  );

  const handleDeleteTrack = useCallback(
    (trackId: string) => {
      setTracks((prev) => {
        const next = prev.filter((t) => t.id !== trackId);
        if (activeTrackId === trackId) {
          setActiveTrackId(next[0]?.id ?? null);
          setIsPlaying(false);
        }
        return next;
      });
      setPlaylists((prev) =>
        prev.map((pl) => ({
          ...pl,
          trackIds: pl.trackIds.filter((id) => id !== trackId),
        }))
      );
      showToast('Lagu dihapus dari daftar');
    },
    [activeTrackId, showToast]
  );

  const handleAddToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const target = playlists.find((p) => p.id === playlistId);
      setPlaylists((prev) => addTrackToPlaylistList(prev, playlistId, trackId));
      if (target) {
        showToast(`Ditambahkan ke "${target.name}"`);
      }
    },
    [playlists, showToast]
  );

  const handleRemoveFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) =>
        removeTrackFromPlaylistList(prev, playlistId, trackId)
      );
      showToast('Lagu dikeluarkan dari playlist');
    },
    [showToast]
  );

  const handleCreatePlaylist = useCallback(
    (name: string, description: string) => {
      const created: Playlist = {
        id: `pl-${Date.now()}`,
        name,
        description,
        trackIds: [],
        createdAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [created, ...prev]);
      showToast(`Playlist "${name}" dibuat`);
    },
    [showToast]
  );

  const handleDeletePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
      showToast('Playlist dihapus');
    },
    [showToast]
  );

  const handleExportPlaylist = useCallback(
    (
      playlist: Playlist,
      playlistTracks: Track[],
      format: PlaylistExportFormat
    ) => {
      const filename = downloadExportedPlaylist(playlist, playlistTracks, format);
      showToast(`Playlist diekspor sebagai ${filename}`);
    },
    [showToast]
  );

  const handleOpenLyrics = useCallback((track: Track) => {
    setLyricsTrackId(track.id);
    setLyricsOpen(true);
  }, []);

  const handleRefillCredits = useCallback(() => {
    setCredits(INITIAL_CREDITS);
    showToast('Kredit studio diisi ulang ke 50 Credits');
  }, [showToast]);

  const handleVolumeChange = useCallback((nextVolume: number) => {
    const clamped = clampVolume(nextVolume);
    setVolume(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleToggleLyricsDrawer = useCallback(() => {
    if (!activeTrack) return;
    setLyricsOpen((prev) => {
      if (!prev) {
        setLyricsTrackId(activeTrack.id);
      }
      return !prev;
    });
  }, [activeTrack]);

  useKeyboardShortcuts({
    togglePlay: handleTogglePlayPause,
    nextTrack: () => {
      if (tracks.length > 1) handleStepTrack(1);
    },
    prevTrack: () => {
      if (tracks.length > 1) handleStepTrack(-1);
    },
    toggleShuffle: () => {
      if (tracks.length > 1) handleToggleShuffle();
    },
    cycleRepeat: () => {
      if (tracks.length > 0) handleCycleRepeat();
    },
    volumeUp: () => {
      setVolume((prev) => {
        const next = clampVolume((isMuted ? 0 : prev) + 0.1);
        setIsMuted(false);
        return next;
      });
    },
    volumeDown: () => {
      setVolume((prev) => {
        const next = clampVolume(prev - 0.1);
        if (next === 0) setIsMuted(true);
        return next;
      });
    },
    toggleMute: handleToggleMute,
    toggleLyrics: handleToggleLyricsDrawer,
    toggleHelp: () => setShortcutsOpen((prev) => !prev),
    closeOverlay: () => {
      if (shortcutsOpen) {
        setShortcutsOpen(false);
      } else if (lyricsOpen) {
        setLyricsOpen(false);
      } else if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    },
  });

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0B0B0F] text-[#F4F4F8]">
      {/* Mobile Top Bar (compact, keeps combined sticky chrome under mobile height cap) */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0E0E14] px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.06] hover:text-white"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="flex items-center gap-2 text-base font-bold tracking-tight text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#EC4899] text-white">
              <Disc3 className="h-4 w-4" aria-hidden="true" />
            </span>
            MelodiAI
          </span>
        </div>

        <span className="flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums text-zinc-300">
          <Zap className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
          {credits} Credits
        </span>
      </header>

      {/* Main 3-Column Studio Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Column 1: Left Navigation Sidebar */}
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          credits={credits}
          maxCredits={INITIAL_CREDITS}
          onRefillCredits={handleRefillCredits}
          mySongsCount={mySongsCount}
          playlistsCount={playlists.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Columns 2 & 3: Main Workspace */}
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden lg:flex-row">
          {/* Column 2 (Center-Left): Song Creator Panel (visible in Create mode) */}
          {activeSection === 'create' && (
            <div className="w-full shrink-0 lg:w-[376px] xl:w-[404px] lg:h-full lg:overflow-hidden">
              <CreatePanel
                form={form}
                onChangeForm={handleFormChange}
                onSubmit={handleCreateSong}
                isGenerating={Boolean(generatingJob && !generatingJob.isExtend)}
                validationError={validationError}
                credits={credits}
              />
            </div>
          )}

          {/* Column 3 (Center-Right): Track List / Explore Feed / Library / Playlists */}
          <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:overflow-hidden">
            <TrackFeed
              activeSection={activeSection}
              tracks={tracks}
              playlists={playlists}
              activeTrackId={activeTrackId}
              isPlaying={isPlaying}
              generatingJob={generatingJob}
              extendingTrackId={extendingTrackId}
              onTogglePlay={handleTogglePlay}
              onToggleLike={handleToggleLike}
              onExtend={handleExtendTrack}
              onDownload={handleDownloadTrack}
              onCopyPrompt={handleCopyPrompt}
              onDelete={handleDeleteTrack}
              onAddToPlaylist={handleAddToPlaylist}
              onRemoveFromPlaylist={handleRemoveFromPlaylist}
              onCreatePlaylist={handleCreatePlaylist}
              onDeletePlaylist={handleDeletePlaylist}
              onExportPlaylist={handleExportPlaylist}
              onOpenLyrics={handleOpenLyrics}
              onNavigateCreate={() => setActiveSection('create')}
            />
          </div>
        </main>
      </div>

      {/* Sticky Bottom Audio Player */}
      <AudioPlayerBar
        track={activeTrack}
        isPlaying={isPlaying}
        onTogglePlayPause={handleTogglePlayPause}
        onPrevious={() => handleStepTrack(-1)}
        onNext={() => handleStepTrack(1)}
        onTrackEnded={handleTrackEnded}
        isShuffle={isShuffle}
        onToggleShuffle={handleToggleShuffle}
        repeatMode={repeatMode}
        onCycleRepeat={handleCycleRepeat}
        volume={volume}
        isMuted={isMuted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        lyricsOpen={lyricsOpen}
        onToggleLyrics={handleToggleLyricsDrawer}
        shortcutsOpen={shortcutsOpen}
        onToggleShortcuts={() => setShortcutsOpen((prev) => !prev)}
        canPrevNext={tracks.length > 1}
      />

      {/* Lyrics Drawer */}
      <LyricsDrawer
        track={lyricsTrack}
        open={lyricsOpen}
        isPlaying={isPlaying}
        isActiveTrack={Boolean(lyricsTrack && lyricsTrack.id === activeTrackId)}
        onClose={() => setLyricsOpen(false)}
        onTogglePlay={handleTogglePlay}
        onCopyPrompt={handleCopyPrompt}
        onExtend={handleExtendTrack}
      />

      {/* Keyboard Shortcuts Help Modal */}
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      {/* Subtle Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-xl border border-white/[0.14] bg-[#1D1D28]/95 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-zinc-100 shadow-2xl whitespace-nowrap"
        >
          <Check className="h-3.5 w-3.5 text-[#A78BFA] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
