export type ShortcutAction =
  | 'togglePlay'
  | 'nextTrack'
  | 'prevTrack'
  | 'toggleShuffle'
  | 'cycleRepeat'
  | 'volumeUp'
  | 'volumeDown'
  | 'toggleMute'
  | 'toggleLyrics'
  | 'toggleHelp'
  | 'closeOverlay';

export interface ShortcutDefinition {
  action: ShortcutAction;
  keys: string[];
  label: string;
  category: 'Pemutaran' | 'Tampilan & Navigasi';
}

export const KEYBOARD_SHORTCUTS: ShortcutDefinition[] = [
  {
    action: 'togglePlay',
    keys: ['Space'],
    label: 'Putar / Jeda lagu aktif',
    category: 'Pemutaran',
  },
  {
    action: 'prevTrack',
    keys: ['←'],
    label: 'Lagu sebelumnya',
    category: 'Pemutaran',
  },
  {
    action: 'nextTrack',
    keys: ['→'],
    label: 'Lagu berikutnya',
    category: 'Pemutaran',
  },
  {
    action: 'toggleShuffle',
    keys: ['S'],
    label: 'Aktifkan / Matikan acak (Shuffle)',
    category: 'Pemutaran',
  },
  {
    action: 'cycleRepeat',
    keys: ['R'],
    label: 'Ganti mode ulangi (Mati / Semua / Satu)',
    category: 'Pemutaran',
  },
  {
    action: 'volumeUp',
    keys: ['↑'],
    label: 'Naikkan volume (+10%)',
    category: 'Pemutaran',
  },
  {
    action: 'volumeDown',
    keys: ['↓'],
    label: 'Turunkan volume (-10%)',
    category: 'Pemutaran',
  },
  {
    action: 'toggleMute',
    keys: ['M'],
    label: 'Bisukan / Nyalakan suara',
    category: 'Pemutaran',
  },
  {
    action: 'toggleLyrics',
    keys: ['L'],
    label: 'Buka / Tutup panel lirik',
    category: 'Tampilan & Navigasi',
  },
  {
    action: 'toggleHelp',
    keys: ['?'],
    label: 'Tampilkan daftar pintasan',
    category: 'Tampilan & Navigasi',
  },
  {
    action: 'closeOverlay',
    keys: ['Esc'],
    label: 'Tutup modal atau panel lirik',
    category: 'Tampilan & Navigasi',
  },
];

export interface MinimalKeyEvent {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

export interface MinimalEventTarget {
  tagName?: string;
  type?: string;
  isContentEditable?: boolean;
}

/**
 * Returns true if keyboard input should stay inside a text/form control
 * rather than triggering global audio shortcuts.
 */
export function isEditableTarget(target: MinimalEventTarget | null | undefined): boolean {
  if (!target) return false;
  if (target.isContentEditable) return true;

  const tag = target.tagName?.toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;

  if (tag === 'INPUT') {
    const inputType = (target.type || 'text').toLowerCase();
    // Allow range sliders to still handle their own arrow keys without hijacking
    return inputType !== 'button' && inputType !== 'submit' && inputType !== 'checkbox';
  }

  return false;
}

/**
 * Maps a keyboard event to a MelodiAI ShortcutAction, or null if ignored.
 */
export function matchKeyboardShortcut(
  event: MinimalKeyEvent,
  target: MinimalEventTarget | null | undefined
): ShortcutAction | null {
  if (event.key === 'Escape') {
    return 'closeOverlay';
  }

  // Never intercept browser/OS shortcuts like Cmd+L, Ctrl+M, Alt+ArrowLeft
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return null;
  }

  if (isEditableTarget(target)) {
    return null;
  }

  // Space on a focused button should activate that button normally rather than double-triggering
  const tag = target?.tagName?.toUpperCase();
  if ((event.code === 'Space' || event.key === ' ') && (tag === 'BUTTON' || tag === 'A')) {
    return null;
  }

  if (event.code === 'Space' || event.key === ' ') {
    return 'togglePlay';
  }

  if (event.key === '?' || (event.key === '/' && event.shiftKey)) {
    return 'toggleHelp';
  }

  switch (event.key) {
    case 'ArrowRight':
      return 'nextTrack';
    case 'ArrowLeft':
      return 'prevTrack';
    case 'ArrowUp':
      return 'volumeUp';
    case 'ArrowDown':
      return 'volumeDown';
    case 'm':
    case 'M':
      return 'toggleMute';
    case 's':
    case 'S':
      return 'toggleShuffle';
    case 'r':
    case 'R':
      return 'cycleRepeat';
    case 'l':
    case 'L':
      return 'toggleLyrics';
    default:
      return null;
  }
}

export function clampVolume(value: number): number {
  return Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
}
