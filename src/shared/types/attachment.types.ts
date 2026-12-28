/** A file sent in a message. */
export interface MessageAttachment {
  id: string;
  name: string;
  /** For example "image/png" or "audio/webm" (a voice note). */
  mime_type: string;
  /** In bytes. */
  size: number;
  url: string;
}

/** A file that is chosen but not sent yet. */
export interface AttachmentDraft {
  id: string;
  file: File;
  /** Null for documents and voice notes. */
  previewUrl: string | null;
}

export interface MessageAttachmentProps {
  attachment: MessageAttachment;
}

export interface AttachmentDraftsProps {
  drafts: AttachmentDraft[];
  onRemove: (id: string) => void;
}

export interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

/** Why these files cannot be sent; undefined when they can. */
export type FileCheck = (files: File[]) => string | undefined;
