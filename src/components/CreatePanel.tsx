import { Loader2, Music2, Shuffle, Sparkles } from 'lucide-react';
import type { CreateSongPayload, CreatorMode, ModelVersion } from '../types/music';
import {
  CREDITS_PER_GENERATION,
  LYRIC_STRUCTURE_TAGS,
  QUICK_GENRE_TAGS,
  insertLyricStructureTag,
  pickRandomLyricsTemplate,
  toggleStyleTag,
} from '../utils/musicLogic';

interface CreatePanelProps {
  form: CreateSongPayload;
  onChangeForm: (updater: (prev: CreateSongPayload) => CreateSongPayload) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  validationError: string | null;
  credits: number;
}

const MODEL_OPTIONS: { value: ModelVersion; label: string; detail: string }[] = [
  { value: 'v4.0', label: 'v4.0', detail: 'Vokal jernih & struktur modern' },
  { value: 'v3.5', label: 'v3.5', detail: 'Klasik cepat & eksperimental' },
];

export function CreatePanel({
  form,
  onChangeForm,
  onSubmit,
  isGenerating,
  validationError,
  credits,
}: CreatePanelProps) {
  const activeStyleTokens = form.style
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const handleModeChange = (mode: CreatorMode) => {
    onChangeForm((prev) => ({ ...prev, mode }));
  };

  const handleGenerateRandomLyrics = () => {
    const template = pickRandomLyricsTemplate(form.lyrics);
    onChangeForm((prev) => ({
      ...prev,
      lyrics: template.lyrics,
      style: prev.style.trim() ? prev.style : template.style,
      title: prev.title.trim() ? prev.title : template.title,
    }));
  };

  const handleInsertStructure = (tag: string) => {
    onChangeForm((prev) => ({
      ...prev,
      lyrics: insertLyricStructureTag(prev.lyrics, tag),
    }));
  };

  const handleToggleGenreChip = (tag: string) => {
    onChangeForm((prev) => ({
      ...prev,
      style: toggleStyleTag(prev.style, tag),
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      aria-label="Panel Pembuat Lagu"
      className="flex flex-col h-full bg-[#111118] border-b lg:border-b-0 lg:border-r border-white/[0.08]"
    >
      {/* Top Panel Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/[0.08]">
        <h2 className="text-base font-semibold text-white tracking-tight">
          Buat Lagu
        </h2>

        {/* Model Version Selector */}
        <div className="flex items-center gap-1 rounded-lg bg-[#16161E] p-1 border border-white/[0.08]">
          {MODEL_OPTIONS.map((opt) => {
            const active = form.modelVersion === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                title={opt.detail}
                aria-pressed={active}
                onClick={() =>
                  onChangeForm((prev) => ({ ...prev, modelVersion: opt.value }))
                }
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {/* Form with Independently Scrollable Body + Pinned Submit Dock */}
      <form
        onSubmit={handleFormSubmit}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Simple / Custom Mode Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Mode Pembuatan Lagu"
            className="grid grid-cols-2 gap-1 rounded-xl bg-[#16161E] p-1 border border-white/[0.08]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={form.mode === 'simple'}
              onClick={() => handleModeChange('simple')}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                form.mode === 'simple'
                  ? 'bg-white/[0.11] text-white shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Simple Mode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={form.mode === 'custom'}
              onClick={() => handleModeChange('custom')}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                form.mode === 'custom'
                  ? 'bg-white/[0.11] text-white shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Custom Mode
            </button>
          </div>

          {/* Instrumental Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-[#16161E] border border-white/[0.08] px-3.5 py-2.5">
            <div>
              <label
                htmlFor="instrumental-toggle"
                className="text-sm font-medium text-zinc-100 block"
              >
                Instrumental
              </label>
              <span className="text-xs text-zinc-500">
                Hasilkan musik murni tanpa vokal
              </span>
            </div>
            <button
              id="instrumental-toggle"
              type="button"
              role="switch"
              aria-checked={form.instrumental}
              aria-label="Toggle Instrumental"
              onClick={() =>
                onChangeForm((prev) => ({
                  ...prev,
                  instrumental: !prev.instrumental,
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                form.instrumental
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899]'
                  : 'bg-white/[0.14]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-200 ${
                  form.instrumental ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {form.mode === 'simple' ? (
            /* SIMPLE MODE */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="simple-prompt-input"
                  className="text-sm font-medium text-zinc-200"
                >
                  Deskripsi Lagu
                </label>
                <span className="font-mono text-xs tabular-nums text-zinc-500">
                  {form.prompt.length}/300
                </span>
              </div>
              <textarea
                id="simple-prompt-input"
                rows={4}
                maxLength={300}
                value={form.prompt}
                onChange={(e) =>
                  onChangeForm((prev) => ({ ...prev, prompt: e.target.value }))
                }
                placeholder="Contoh: Lagu Lo-Fi hangat tentang hujan sore di Jakarta dengan petikan gitar akustik dan beat santai..."
                className="w-full resize-none rounded-xl bg-[#16161E] border border-white/[0.09] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 transition-colors leading-relaxed"
              />

              {/* Quick Inspiration Starters */}
              <div className="space-y-2 pt-0.5">
                <span className="text-xs text-zinc-500 block">
                  Ide cepat:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Synthwave malam neon 80an',
                    'Dangdut Koplo panggung meriah',
                    'Lo-Fi hujan & kopi hangat',
                    'Jazz saksofon larut malam',
                  ].map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() =>
                        onChangeForm((prev) => ({ ...prev, prompt: idea }))
                      }
                      className="rounded-lg border border-white/[0.08] bg-[#16161E] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/[0.18] hover:text-white transition-colors"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* CUSTOM MODE */
            <div className="space-y-4">
              {/* Lyrics Section (Hidden when Instrumental is ON) */}
              {!form.instrumental && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="custom-lyrics-input"
                      className="text-sm font-medium text-zinc-200"
                    >
                      Lyrics
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateRandomLyrics}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#16161E] px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Shuffle className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                      <span>Generate Random Lyrics</span>
                    </button>
                  </div>

                  {/* Structure Tag Inserters */}
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    aria-label="Sisipkan tag struktur lirik"
                  >
                    {LYRIC_STRUCTURE_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleInsertStructure(tag)}
                        className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-zinc-300 hover:bg-white/[0.11] hover:text-white transition-colors whitespace-nowrap"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <textarea
                    id="custom-lyrics-input"
                    rows={4}
                    value={form.lyrics}
                    onChange={(e) =>
                      onChangeForm((prev) => ({
                        ...prev,
                        lyrics: e.target.value,
                      }))
                    }
                    placeholder={'[Verse]\nTulis lirik lagumu di sini...\n\n[Chorus]\nMasukkan bagian reff yang mudah diingat...'}
                    className="w-full resize-none rounded-xl bg-[#16161E] border border-white/[0.09] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 transition-colors leading-relaxed"
                  />
                </div>
              )}

              {/* Style of Music */}
              <div className="space-y-2">
                <label
                  htmlFor="style-of-music-input"
                  className="text-sm font-medium text-zinc-200 block"
                >
                  Style of Music
                </label>
                <input
                  id="style-of-music-input"
                  type="text"
                  value={form.style}
                  onChange={(e) =>
                    onChangeForm((prev) => ({ ...prev, style: e.target.value }))
                  }
                  placeholder="Pop, Synthwave, Upbeat, Female Vocals..."
                  className="w-full rounded-xl bg-[#16161E] border border-white/[0.09] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 transition-colors"
                />

                {/* Interactive Quick Genre Filter/Adder Controls */}
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih genre cepat">
                  {QUICK_GENRE_TAGS.map((tag) => {
                    const selected = activeStyleTokens.includes(tag.toLowerCase());
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleToggleGenreChip(tag)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                          selected
                            ? 'bg-[#7C3AED]/20 border-[#7C3AED]/70 text-white'
                            : 'bg-[#16161E] border-white/[0.08] text-zinc-400 hover:text-zinc-100 hover:border-white/[0.18]'
                        }`}
                      >
                        {selected ? `${tag} ✓` : `+ ${tag}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Song Title */}
              <div className="space-y-1.5">
                <label
                  htmlFor="song-title-input"
                  className="text-sm font-medium text-zinc-200 block"
                >
                  Song Title
                </label>
                <input
                  id="song-title-input"
                  type="text"
                  maxLength={80}
                  value={form.title}
                  onChange={(e) =>
                    onChangeForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Contoh: Lampu Kota Tengah Malam"
                  className="w-full rounded-xl bg-[#16161E] border border-white/[0.09] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 transition-colors"
                />
              </div>
            </div>
          )}
        </div>

        {/* Pinned Validation Feedback + Primary Submit CTA */}
        <div className="shrink-0 space-y-2.5 border-t border-white/[0.08] bg-[#111118] px-5 py-3.5">
          {validationError && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 leading-relaxed"
            >
              {validationError}
            </p>
          )}

          <button
            type="submit"
            disabled={isGenerating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#EC4899] px-5 py-3 text-sm font-semibold text-white shadow-md transition-opacity duration-150 hover:opacity-95 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Generating 2 Tracks...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Create Song</span>
                <span className="ml-1 font-mono text-xs font-normal text-white/80 tabular-nums">
                  ({CREDITS_PER_GENERATION} cr)
                </span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
              Model {form.modelVersion}
            </span>
            <span className="font-mono tabular-nums">
              {credits} credits tersisa
            </span>
          </div>
        </div>
      </form>
    </section>
  );
}
