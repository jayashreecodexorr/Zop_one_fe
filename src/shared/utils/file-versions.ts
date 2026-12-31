import type { StoredFile } from '../types/common.types';

/** Whether a newer file took the place of this one. */
export const isReplaced = (files: readonly StoredFile[], { id }: StoredFile): boolean =>
  files.some((file) => file.previous_file_id === id);
