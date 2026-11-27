import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Download,
  FileCode2,
  FileJson,
  ListMusic,
  Loader2,
  Music,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  DownloadFormat,
  GeneratingJob,
  NavSection,
  Playlist,
  Track,
} from '../types/music';
import {
  QUICK_GENRE_TAGS,
  filterTracks,
  getMatchedLyricExcerpt,
  type SearchScope,
} from '../utils/musicLogic';
import type { PlaylistExportFormat } from '../utils/playlistExport';
import { TrackCard } from './TrackCard';

const SEARCH_SCOPE_OPTIONS: { id: SearchScope; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'title', label: 'Judul' },
  { id: 'style', label: 'Style' },
  { id: 'lyrics', label: 'Lirik' },
];

interface TrackFeedProps {
  activeSection: NavSection;
  tracks: Track[];
  playlists: Playlist[];
  activeTrackId: string | null;
  isPlaying: boolean;
  generatingJob: GeneratingJob | null;
  extendingTrackId: string | null;
  onTogglePlay: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onExtend: (track: Track) => void;
  onDownload: (track: Track, format: DownloadFormat) => void;
  onCopyPrompt: (track: Track) => void;
  onDelete: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onRemoveFromPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylist: (name: string, description: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onExportPlaylist: (
    playlist: Playlist,
    playlistTracks: Track[],
    format: PlaylistExportFormat
  ) => void;
  onOpenLyrics: (track: Track) => void;
  onNavigateCreate: () => void;
}

export function TrackFeed({
  activeSection,
  tracks,
  playlists,
  activeTrackId,
  isPlaying,
  generatingJob,
  extendingTrackId,
  onTogglePlay,
  onToggleLike,
  onExtend,
  onDownload,
  onCopyPrompt,
  onDelete,
  onAddToPlaylist,
  onRemoveFromPlaylist,
  onCreatePlaylist,
  onDeletePlaylist,
  onExportPlaylist,
  onOpenLyrics,
  onNavigateCreate,
}: TrackFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<SearchScope>('all');
  const [exploreGenre, setExploreGenre] = useState<string>('All');
  const [libraryTab, setLibraryTab] = useState<'all' | 'liked' | 'instrumental'>('all');
  const [createTab, setCreateTab] = useState<'workspace' | 'trending'>('workspace');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>(
    playlists[0]?.id ?? ''
  );
  const [showNewPlaylistForm, setShowNewPlaylistForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [playlistFormError, setPlaylistFormError] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [exportMenuOpen]);

  const handleSubmitPlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) {
      setPlaylistFormError('Nama playlist tidak boleh kosong.');
      return;
    }
    onCreatePlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setPlaylistFormError(null);
    setShowNewPlaylistForm(false);
  };

  // Compute filtered track list according to active view
  const displayedTracks = (() => {
    if (activeSection === 'create') {
      return filterTracks(tracks, {
        query: searchQuery,
        searchScope,
        onlyMine: createTab === 'workspace',
        onlyCommunity: createTab === 'trending',
      });
    }
    if (activeSection === 'explore') {
      return filterTracks(tracks, {
        query: searchQuery,
        searchScope,
        genreFilter: exploreGenre,
      });
    }
    if (activeSection === 'library') {
      return filterTracks(tracks, {
        query: searchQuery,
        searchScope,
        libraryTab,
        onlyMine: libraryTab === 'all',
      });
    }
    return [];
  })();

  const activePlaylist =
    playlists.find((p) => p.id === selectedPlaylistId) ?? playlists[0] ?? null;

  const rawPlaylistTracks = activePlaylist
    ? activePlaylist.trackIds
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t))
    : [];

  const playlistTracks = filterTracks(rawPlaylistTracks, {
    query: searchQuery,
    searchScope,
  });

  const getLyricPreview = (track: Track): string | null => {
    if (!searchQuery.trim()) return null;
    if (searchScope === 'title' || searchScope === 'style') return null;
    return getMatchedLyricExcerpt(track.lyrics, searchQuery);
  };

  const renderSearchBar = () => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
      <div className="relative w-full sm:w-64">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
          aria-hidden="true"
        />
        <input
          type="text"
          role="searchbox"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Cari lagu berdasarkan judul, style, atau lirik"
          placeholder="Cari judul, style, atau lirik..."
          className="w-full rounded-xl border border-white/[0.09] bg-[#16161E] pl-9 pr-8 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Cakupan pencarian"
        className="inline-flex items-center gap-0.5 rounded-lg bg-[#16161E] p-1 border border-white/[0.08] self-start sm:self-auto shrink-0"
      >
        {SEARCH_SCOPE_OPTIONS.map((opt) => {
          const active = searchScope === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSearchScope(opt.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white/[0.12] text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderSkeletonCards = () => {
    if (!generatingJob) return null;
    const items = Array.from({ length: generatingJob.count });
    return (
      <div className="space-y-2.5" aria-live="polite" aria-busy="true">
        {items.map((_, idx) => (
          <div
            key={`${generatingJob.id}-${idx}`}
            data-testid="generating-skeleton"
            className="flex items-center gap-4 rounded-xl border border-[#7C3AED]/35 bg-[#16161E] p-3.5"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED]/30 via-[#6366F1]/25 to-[#EC4899]/25">
              <Loader2
                className="h-6 w-6 animate-spin text-[#C4B5FD]"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white truncate">
                  {generatingJob.isExtend
                    ? `Memperpanjang "${generatingJob.title}"...`
                    : `${generatingJob.title || 'Melodi Baru'} (v${idx + 1})`}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>Menyusun instrumen & vokal</span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="font-mono text-[11px] text-zinc-500">
                  {generatingJob.modelVersion}
                </span>
              </div>
              <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (activeSection === 'playlists') {
    return (
      <section
        aria-label="Playlists"
        className="flex flex-1 flex-col overflow-y-auto px-5 py-6 lg:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Playlists
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Susun koleksi lagu hasil kreasi maupun favorit komunitas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewPlaylistForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#EC4899] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat Playlist</span>
          </button>
        </div>

        {/* Create Playlist Inline Form */}
        {showNewPlaylistForm && (
          <form
            onSubmit={handleSubmitPlaylist}
            className="mt-5 rounded-xl border border-white/[0.1] bg-[#16161E] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Playlist Baru</h2>
              <button
                type="button"
                aria-label="Tutup form playlist baru"
                onClick={() => setShowNewPlaylistForm(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="playlist-name-input"
                  className="block text-xs font-medium text-zinc-300 mb-1"
                >
                  Nama Playlist
                </label>
                <input
                  id="playlist-name-input"
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="Misal: Fokus Larut Malam"
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0B0B0F] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="playlist-desc-input"
                  className="block text-xs font-medium text-zinc-300 mb-1"
                >
                  Deskripsi Singkat
                </label>
                <input
                  id="playlist-desc-input"
                  type="text"
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Kumpulan trek instrumental & synthwave"
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0B0B0F] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            </div>
            {playlistFormError && (
              <p role="alert" className="text-xs text-rose-400">
                {playlistFormError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewPlaylistForm(false)}
                className="rounded-lg border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-lg bg-white text-[#0B0B0F] px-4 py-2 text-xs font-semibold hover:bg-zinc-200"
              >
                Simpan Playlist
              </button>
            </div>
          </form>
        )}

        {/* Playlist Selector Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((pl) => {
            const isSelected = activePlaylist?.id === pl.id;
            const validCount = pl.trackIds.filter((id) =>
              tracks.some((t) => t.id === id)
            ).length;
            return (
              <div
                key={pl.id}
                className={`flex items-start justify-between gap-2 rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? 'bg-[#1B1B26] border-[#7C3AED]/60'
                    : 'bg-[#16161E] border-white/[0.07] hover:border-white/[0.15]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPlaylistId(pl.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <ListMusic
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#A78BFA]' : 'text-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-semibold text-white">
                      {pl.name}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">
                    {pl.description || 'Koleksi trek pilihan MelodiAI.'}
                  </p>
                  <span className="mt-2 inline-block font-mono text-[11px] tabular-nums text-zinc-500">
                    {validCount} lagu
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePlaylist(pl.id)}
                  aria-label={`Hapus playlist ${pl.name}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Playlist Detail */}
        {activePlaylist ? (
          <div className="mt-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {activePlaylist.name}
                </h2>
                <p className="text-xs text-zinc-400">
                  {playlistTracks.length} dari {rawPlaylistTracks.length} lagu ditampilkan
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {rawPlaylistTracks.length > 0 && renderSearchBar()}

                {/* Export Playlist Dropdown (JSON / M3U) */}
                <div className="relative" ref={exportMenuRef}>
                  <button
                    type="button"
                    disabled={rawPlaylistTracks.length === 0}
                    onClick={() => setExportMenuOpen((prev) => !prev)}
                    aria-expanded={exportMenuOpen}
                    aria-label={`Ekspor playlist ${activePlaylist.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#16161E] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <span>Export</span>
                  </button>

                  {exportMenuOpen && (
                    <div
                      role="menu"
                      aria-label={`Format ekspor untuk ${activePlaylist.name}`}
                      className="absolute right-0 top-10 z-30 w-52 rounded-xl border border-white/[0.12] bg-[#1D1D28] p-1.5 shadow-xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onExportPlaylist(activePlaylist, rawPlaylistTracks, 'json');
                          setExportMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
                      >
                        <span className="flex items-center gap-2">
                          <FileJson className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                          <span>Export JSON</span>
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500">.json</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onExportPlaylist(activePlaylist, rawPlaylistTracks, 'm3u');
                          setExportMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
                      >
                        <span className="flex items-center gap-2">
                          <FileCode2 className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden="true" />
                          <span>Export M3U</span>
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500">.m3u</span>
                      </button>
                    </div>
                  )}
                </div>

                {playlistTracks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onTogglePlay(playlistTracks[0])}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0B0B0F] hover:bg-zinc-200 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Putar Semua</span>
                  </button>
                )}
              </div>
            </div>

            {playlistTracks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#16161E]/50 px-6 py-10 text-center">
                <Music className="mx-auto h-7 w-7 text-zinc-600" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-zinc-200">
                  {searchQuery
                    ? `Tidak ada lagu cocok dengan "${searchQuery}"`
                    : 'Playlist ini masih kosong'}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {searchQuery
                    ? 'Coba kata kunci judul, style, atau lirik lainnya.'
                    : 'Buka menu titik tiga pada lagu mana saja lalu pilih Tambah ke Playlist.'}
                </p>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-4 rounded-lg border border-white/[0.12] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.06]"
                  >
                    Reset Pencarian
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {playlistTracks.map((track) => (
                  <div key={track.id} className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <TrackCard
                        track={track}
                        isActive={activeTrackId === track.id}
                        isPlaying={isPlaying}
                        playlists={playlists}
                        onTogglePlay={onTogglePlay}
                        onToggleLike={onToggleLike}
                        onExtend={onExtend}
                        onDownload={onDownload}
                        onCopyPrompt={onCopyPrompt}
                        onDelete={onDelete}
                        onAddToPlaylist={onAddToPlaylist}
                        onOpenLyrics={onOpenLyrics}
                        isExtending={extendingTrackId === track.id}
                        matchedLyric={getLyricPreview(track)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onRemoveFromPlaylist(activePlaylist.id, track.id)
                      }
                      aria-label={`Keluarkan ${track.title} dari ${activePlaylist.name}`}
                      title="Keluarkan dari playlist"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#16161E] text-zinc-400 hover:text-rose-400 hover:border-rose-500/30"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-white/[0.12] p-10 text-center">
            <p className="text-sm text-zinc-300">Belum ada playlist.</p>
          </div>
        )}
      </section>
    );
  }

  const headerTitle =
    activeSection === 'create'
      ? 'Daftar Lagu & Studio'
      : activeSection === 'explore'
        ? 'Explore Komunitas'
        : 'Library Lagu Saya';

  const headerSubtitle =
    activeSection === 'create'
      ? 'Putar, perpanjang, atau unduh variasi lagu yang baru dibuat.'
      : activeSection === 'explore'
        ? 'Temukan lagu tren pilihan komunitas kreator MelodiAI.'
        : 'Semua karya buatanmu, lagu yang disukai, dan trek instrumental.';

  return (
    <section
      aria-label={headerTitle}
      className="flex flex-1 flex-col overflow-y-auto px-5 py-5 lg:px-7 lg:py-6"
    >
      {/* Top Feed Header + Search */}
      <div className="flex flex-col gap-4 pb-5 border-b border-white/[0.08]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              {headerTitle}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{headerSubtitle}</p>
          </div>

          {renderSearchBar()}
        </div>

        {/* Contextual Segmented Filter Tabs */}
        {activeSection === 'create' && (
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter daftar lagu studio"
              className="inline-flex items-center gap-1 rounded-lg bg-[#16161E] p-1 border border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={createTab === 'workspace'}
                onClick={() => setCreateTab('workspace')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  createTab === 'workspace'
                    ? 'bg-white/[0.11] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Kreasi Saya
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={createTab === 'trending'}
                onClick={() => setCreateTab('trending')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  createTab === 'trending'
                    ? 'bg-white/[0.11] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Tren Komunitas
              </button>
            </div>

            <span className="font-mono text-xs tabular-nums text-zinc-500">
              {displayedTracks.length} lagu
            </span>
          </div>
        )}

        {activeSection === 'explore' && (
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter genre explore"
          >
            {['All', ...QUICK_GENRE_TAGS].map((genre) => {
              const active = exploreGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setExploreGenre(genre)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap border ${
                    active
                      ? 'bg-[#7C3AED]/20 border-[#7C3AED]/60 text-white'
                      : 'bg-[#16161E] border-white/[0.08] text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {genre === 'All' ? 'Semua Genre' : genre}
                </button>
              );
            })}
          </div>
        )}

        {activeSection === 'library' && (
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter library"
              className="inline-flex items-center gap-1 rounded-lg bg-[#16161E] p-1 border border-white/[0.08]"
            >
              {[
                { id: 'all', label: 'Lagu Saya' },
                { id: 'liked', label: 'Disukai' },
                { id: 'instrumental', label: 'Instrumental' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={libraryTab === tab.id}
                  onClick={() =>
                    setLibraryTab(tab.id as 'all' | 'liked' | 'instrumental')
                  }
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    libraryTab === tab.id
                      ? 'bg-white/[0.11] text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs tabular-nums text-zinc-500">
              {displayedTracks.length} lagu
            </span>
          </div>
        )}
      </div>

      {/* Feed Content */}
      <div className="mt-5 space-y-2.5 pb-6">
        {renderSkeletonCards()}

        {displayedTracks.length === 0 && !generatingJob ? (
          <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#16161E]/50 px-6 py-14 text-center">
            <Disc3 className="mx-auto h-9 w-9 text-zinc-600" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-zinc-100">
              Belum ada lagu yang cocok
            </h3>
            <p className="mt-1 text-xs text-zinc-400 max-w-sm mx-auto">
              {searchQuery
                ? `Tidak ditemukan lagu untuk kata kunci "${searchQuery}". Coba reset pencarian.`
                : 'Mulai buat lagu pertamamu menggunakan Simple Mode atau Custom Mode.'}
            </p>
            <div className="mt-5 flex justify-center gap-2">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchScope('all');
                    setExploreGenre('All');
                  }}
                  className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06]"
                >
                  Reset Filter
                </button>
              )}
              {activeSection !== 'create' && (
                <button
                  type="button"
                  onClick={onNavigateCreate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#EC4899] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Buat Lagu Baru</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          displayedTracks.map((track) => (
            <TrackCard
              key={track.id}
              track={track}
              isActive={activeTrackId === track.id}
              isPlaying={isPlaying}
              playlists={playlists}
              onTogglePlay={onTogglePlay}
              onToggleLike={onToggleLike}
              onExtend={onExtend}
              onDownload={onDownload}
              onCopyPrompt={onCopyPrompt}
              onDelete={onDelete}
              onAddToPlaylist={onAddToPlaylist}
              onOpenLyrics={onOpenLyrics}
              isExtending={extendingTrackId === track.id}
              matchedLyric={getLyricPreview(track)}
            />
          ))
        )}
      </div>
    </section>
  );
}
