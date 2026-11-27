import { Keyboard, X } from 'lucide-react';
import { KEYBOARD_SHORTCUTS } from '../utils/shortcuts';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES = ['Pemutaran', 'Tampilan & Navigasi'] as const;

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.1] bg-[#16161E] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[#A78BFA]">
              <Keyboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="shortcuts-modal-title"
                className="text-base font-semibold text-white"
              >
                Pintasan Keyboard
              </h2>
              <p className="text-xs text-zinc-500">
                Kontrol cepat studio saat tidak mengetik di kolom input
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar pintasan keyboard"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Shortcut Groups */}
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4 space-y-5">
          {CATEGORIES.map((category) => {
            const items = KEYBOARD_SHORTCUTS.filter((s) => s.category === category);
            return (
              <div key={category}>
                <h3 className="text-xs font-semibold text-zinc-400 mb-2.5">
                  {category}
                </h3>
                <ul className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#111118]">
                  {items.map((item) => (
                    <li
                      key={item.action}
                      className="flex items-center justify-between gap-4 px-3.5 py-2.5"
                    >
                      <span className="text-xs text-zinc-200">{item.label}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        {item.keys.map((keyLabel) => (
                          <kbd
                            key={keyLabel}
                            className="inline-flex min-w-[28px] items-center justify-center rounded-md border border-white/[0.14] bg-[#1D1D28] px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-100 shadow-xs"
                          >
                            {keyLabel}
                          </kbd>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Footer Tip */}
        <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#111118]/80 px-5 py-3 text-xs text-zinc-500">
          <span>Tekan ? kapan saja untuk membuka panduan ini</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/[0.1] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.1] hover:text-white transition-colors whitespace-nowrap"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
