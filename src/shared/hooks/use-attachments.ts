import { useState } from 'react';
import type { AttachmentDraft, FileCheck } from '../types/attachment.types';
import { isImageType } from '../utils/attachment';
import { notify } from '../utils/notify';

/**
 * Files chosen for the next message. `check` says why files cannot be sent; those show a warning
 * and are not added.
 */
export const useAttachments = (check: FileCheck) => {
  const [drafts, setDrafts] = useState<AttachmentDraft[]>([]);

  const add = (files: File[]) => {
    const error = check([...drafts.map(({ file }) => file), ...files]);
    if (error) {
      notify.warning(error);
      return;
    }
    const added = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: isImageType(file.type) ? URL.createObjectURL(file) : null,
    }));
    setDrafts((current) => [...current, ...added]);
  };

  const remove = (id: string) => setDrafts((current) => current.filter((item) => item.id !== id));

  const clear = () => setDrafts([]);

  return { drafts, add, remove, clear };
};
