import { FileText } from 'lucide-react';
import Image from 'next/image';
import type { MessageAttachmentProps } from '../../types/attachment.types';
import { isAudioType, isImageType } from '../../utils/attachment';
import { formatFileSize } from '../../utils/format-file-size';

/** An image or file in a message, which opens in a new tab, or a voice note that plays here. */
export function MessageAttachment({ attachment }: MessageAttachmentProps) {
  const { name, mime_type: mimeType, size, url } = attachment;
  if (isAudioType(mimeType)) {
    return <audio controls src={url} aria-label={name} className="h-9 w-64 max-w-full" />;
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" title={name} className="block max-w-full">
      {isImageType(mimeType) ? (
        <Image
          src={url}
          alt={name}
          width={208}
          height={144}
          unoptimized
          className="h-36 w-52 rounded-md bg-white object-cover"
        />
      ) : (
        <span className="flex w-52 max-w-full items-center gap-2 rounded-md bg-white p-2">
          <FileText size={20} className="text-primary shrink-0" />
          <span className="min-w-0 text-xs">
            <span className="block truncate font-medium">{name}</span>
            <span className="text-muted">{formatFileSize(size)}</span>
          </span>
        </span>
      )}
    </a>
  );
}
