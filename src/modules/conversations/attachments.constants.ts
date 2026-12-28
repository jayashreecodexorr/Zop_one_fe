import type { MessageChannel } from '@/shared/types/common.types';

const BYTES_IN_MB = 1024 * 1024;

/** These two image types work on every channel. */
export const IMAGE_TYPES: readonly string[] = ['image/jpeg', 'image/png'];

export { DOCUMENT_TYPES } from '@/shared/constants/attachment.constants';

/** SMS and Instagram take images only. */
export const DOCUMENT_CHANNELS: readonly MessageChannel[] = ['email', 'whatsapp', 'facebook'];

export const MAX_FILES = 5;
const MAX_FILE_MB = 5;
export const MAX_FILE_SIZE = MAX_FILE_MB * BYTES_IN_MB;

export const ATTACHMENT_TEXT = {
  TOO_MANY: `You can send up to ${MAX_FILES} files in one message.`,
  TOO_BIG: `is larger than ${MAX_FILE_MB} MB.`,
  WRONG_TYPE: 'cannot be sent. Use JPG, PNG, PDF, Word or Excel files.',
  IMAGES_ONLY: 'Only images can be sent on',
} as const;
