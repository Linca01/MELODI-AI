import { useEffect, useRef } from 'react';
import {
  matchKeyboardShortcut,
  type MinimalEventTarget,
  type ShortcutAction,
} from '../utils/shortcuts';

export type ShortcutHandlers = Partial<Record<ShortcutAction, () => void>>;

const PREVENT_DEFAULT_ACTIONS = new Set<ShortcutAction>([
  'togglePlay',
  'volumeUp',
  'volumeDown',
  'toggleHelp',
]);

/**
 * Registers global studio keyboard shortcuts with automatic protection
 * against firing while the user is typing in inputs or textareas.
 */
export function useKeyboardShortcuts(
  handlers: ShortcutHandlers,
  enabled = true
): void {
  const handlersRef = useRef<ShortcutHandlers>(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const rawTarget = event.target as HTMLElement | null;
      const targetInfo: MinimalEventTarget | null = rawTarget
        ? {
            tagName: rawTarget.tagName,
            type: (rawTarget as HTMLInputElement).type,
            isContentEditable: rawTarget.isContentEditable,
          }
        : null;

      const action = matchKeyboardShortcut(
        {
          key: event.key,
          code: event.code,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
        },
        targetInfo
      );

      if (!action) return;

      const handler = handlersRef.current[action];
      if (!handler) return;

      if (PREVENT_DEFAULT_ACTIONS.has(action)) {
        event.preventDefault();
      }
      handler();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
