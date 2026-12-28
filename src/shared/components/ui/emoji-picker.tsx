import Picker from 'emoji-picker-react';
import type { EmojiPickerProps } from '../../types/attachment.types';

/** Loaded with next/dynamic, so the emoji package is downloaded only when it is opened. */
export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  return (
    <Picker
      className="[--epr-category-icon-active-color:var(--color-primary)]! [--epr-highlight-color:var(--color-primary)]!"
      emojiStyle="native"
      width="min(320px, calc(100vw - 48px))"
      height="min(340px, 50dvh)"
      previewConfig={{ showPreview: false }}
      onEmojiClick={({ emoji }) => onSelect(emoji)}
    />
  );
}
