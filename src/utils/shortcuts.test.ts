import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYBOARD_SHORTCUTS,
  clampVolume,
  isEditableTarget,
  matchKeyboardShortcut,
} from './shortcuts';

test('matchKeyboardShortcut maps core playback and navigation keys', () => {
  const bodyTarget = { tagName: 'BODY' };

  assert.equal(matchKeyboardShortcut({ key: ' ', code: 'Space' }, bodyTarget), 'togglePlay');
  assert.equal(matchKeyboardShortcut({ key: 'ArrowRight' }, bodyTarget), 'nextTrack');
  assert.equal(matchKeyboardShortcut({ key: 'ArrowLeft' }, bodyTarget), 'prevTrack');
  assert.equal(matchKeyboardShortcut({ key: 'ArrowUp' }, bodyTarget), 'volumeUp');
  assert.equal(matchKeyboardShortcut({ key: 'ArrowDown' }, bodyTarget), 'volumeDown');
  assert.equal(matchKeyboardShortcut({ key: 'm' }, bodyTarget), 'toggleMute');
  assert.equal(matchKeyboardShortcut({ key: 'M' }, bodyTarget), 'toggleMute');
  assert.equal(matchKeyboardShortcut({ key: 's' }, bodyTarget), 'toggleShuffle');
  assert.equal(matchKeyboardShortcut({ key: 'R' }, bodyTarget), 'cycleRepeat');
  assert.equal(matchKeyboardShortcut({ key: 'l' }, bodyTarget), 'toggleLyrics');
  assert.equal(matchKeyboardShortcut({ key: '?' }, bodyTarget), 'toggleHelp');
  assert.equal(matchKeyboardShortcut({ key: '/', shiftKey: true }, bodyTarget), 'toggleHelp');
  assert.equal(matchKeyboardShortcut({ key: 'Escape' }, bodyTarget), 'closeOverlay');
});

test('matchKeyboardShortcut ignores typing inside text inputs, textareas, and contentEditable', () => {
  assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableTarget({ tagName: 'INPUT', type: 'text' }), true);
  assert.equal(isEditableTarget({ tagName: 'INPUT', type: 'search' }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableTarget({ tagName: 'BODY' }), false);

  assert.equal(matchKeyboardShortcut({ key: ' ', code: 'Space' }, { tagName: 'TEXTAREA' }), null);
  assert.equal(matchKeyboardShortcut({ key: 'l' }, { tagName: 'INPUT', type: 'text' }), null);
  assert.equal(matchKeyboardShortcut({ key: 'ArrowRight' }, { tagName: 'INPUT', type: 'range' }), null);
  // Escape still works from inputs to close dialogs cleanly
  assert.equal(matchKeyboardShortcut({ key: 'Escape' }, { tagName: 'INPUT', type: 'text' }), 'closeOverlay');
});

test('matchKeyboardShortcut ignores modifier combos and Space on focused buttons', () => {
  const bodyTarget = { tagName: 'BODY' };
  assert.equal(matchKeyboardShortcut({ key: 'l', metaKey: true }, bodyTarget), null);
  assert.equal(matchKeyboardShortcut({ key: 'm', ctrlKey: true }, bodyTarget), null);
  assert.equal(matchKeyboardShortcut({ key: 'ArrowLeft', altKey: true }, bodyTarget), null);
  assert.equal(matchKeyboardShortcut({ key: ' ', code: 'Space' }, { tagName: 'BUTTON' }), null);
});

test('clampVolume keeps values strictly within 0..1 with 2-decimal precision', () => {
  assert.equal(clampVolume(0.8 + 0.1), 0.9);
  assert.equal(clampVolume(1.2), 1);
  assert.equal(clampVolume(-0.15), 0);
  assert.ok(KEYBOARD_SHORTCUTS.length >= 8);
});
