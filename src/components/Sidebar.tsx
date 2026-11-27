import {
  Compass,
  Disc3,
  Library,
  ListMusic,
  Plus,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { NavSection } from '../types/music';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  credits: number;
  maxCredits: number;
  onRefillCredits: () => void;
  mySongsCount: number;
  playlistsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  credits,
  maxCredits,
  onRefillCredits,
  mySongsCount,
  playlistsCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const creditPercent = Math.min(100, Math.round((credits / Math.max(1, maxCredits)) * 100));

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#0E0E14] px-4 py-5 border-r border-white/[0.08]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-6">
          <button
            type="button"
            onClick={() => {
              onSelectSection('create');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#EC4899] text-white shadow-sm shrink-0">
              <Disc3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[19px] font-bold tracking-tight text-white whitespace-nowrap">
              MelodiAI
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Navigasi utama" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const trailingCount =
              item.id === 'library'
                ? mySongsCount
                : item.id === 'playlists'
                  ? playlistsCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                  isActive
                    ? 'bg-white/[0.09] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-[#A78BFA]' : 'text-zinc-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {trailingCount !== null && (
                  <span className="font-mono text-xs tabular-nums text-zinc-500">
                    {trailingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Credits Indicator */}
      <div className="pt-5">
        <div className="rounded-xl bg-[#16161E] border border-white/[0.08] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 whitespace-nowrap shrink-0">
              <Zap className="h-3.5 w-3.5 text-[#A78BFA] shrink-0" aria-hidden="true" />
              Sisa Kredit
            </span>
            <span
              data-testid="credits-count"
              className="font-mono text-xs font-semibold tabular-nums text-white whitespace-nowrap shrink-0"
            >
              {credits} Credits
            </span>
          </div>

          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
            role="progressbar"
            aria-label="Sisa kredit generasi lagu"
            aria-valuenow={credits}
            aria-valuemin={0}
            aria-valuemax={maxCredits}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#EC4899] transition-all duration-300"
              style={{ width: `${creditPercent}%` }}
            />
          </div>

          <p className="mt-2.5 text-[11px] text-zinc-500 leading-relaxed">
            10 credits / 2 variasi · 5 credits / Extend.
          </p>

          <button
            type="button"
            onClick={onRefillCredits}
            disabled={credits >= maxCredits}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Isi Ulang 50 Credits</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[244px] lg:shrink-0 h-full">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi MelodiAI"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[82vw] h-full">
            {renderSidebarContent()}
          </div>
        </div>
      )}
    </>
  );
}
