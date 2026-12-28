import { FileText, Mic, X } from 'lucide-react';
import Image from 'next/image';
import { ATTACHMENT_LIST_TEXT as ATTACHMENT_TEXT } from '../../constants/attachment.constants';
import type { AttachmentDraftsProps } from '../../types/attachment.types';
import { isAudioType } from '../../utils/attachment';
import { formatFileSize } from '../../utils/format-file-size';

/** Preview of the chosen files above the message box. */
export function AttachmentDrafts({ drafts, onRemove }: AttachmentDraftsProps) {
  return (
    <ul aria-label={ATTACHMENT_TEXT.LIST} className="flex gap-2 overflow-x-auto px-2 pt-2">
      {drafts.map(({ id, file, previewUrl }) => (
        <li
          key={id}
          className="border-line flex w-48 shrink-0 items-center gap-2 rounded-md border p-1.5"
        >
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt=""
              width={36}
              height={36}
              unoptimized
              // The browser keeps the loaded image, so its memory can be freed
              onLoad={() => URL.revokeObjectURL(previewUrl)}
              className="size-9 shrink-0 rounded object-cover"
            />
          ) : (
            <span className="bg-tint text-primary flex size-9 shrink-0 items-center justify-center rounded">
              {isAudioType(file.type) ? <Mic size={18} /> : <FileText size={18} />}
            </span>
          )}
          <span className="min-w-0 flex-1 text-xs">
            <span title={file.name} className="block truncate font-medium">
              {file.name}
            </span>
            <span className="text-muted">{formatFileSize(file.size)}</span>
          </span>
          <button
            type="button"
            aria-label={`${ATTACHMENT_TEXT.REMOVE} ${file.name}`}
            onClick={() => onRemove(id)}
            className="text-muted hover:text-ink shrink-0 rounded p-1 hover:bg-slate-100"
          >
            <X size={14} />
          </button>
        </li>
      ))}
    </ul>
  );
}
