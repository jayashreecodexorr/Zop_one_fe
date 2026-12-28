import type { AttachmentDraft, MessageAttachment } from '../types/attachment.types';

export const isImageType = (mimeType: string): boolean => mimeType.startsWith('image/');

/** A voice note. */
export const isAudioType = (mimeType: string): boolean => mimeType.startsWith('audio/');

/** The chosen files as they show in a message that is still on its way. */
export const previewsOf = (drafts: AttachmentDraft[]): MessageAttachment[] =>
  drafts.map(({ id, file, previewUrl }) => ({
    id,
    name: file.name,
    mime_type: file.type,
    size: file.size,
    url: previewUrl ?? URL.createObjectURL(file),
  }));
