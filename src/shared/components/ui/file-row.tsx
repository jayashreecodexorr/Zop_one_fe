import { Download, File } from 'lucide-react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { formatFileSize } from '../../utils/format-file-size';
import { ActionMenu } from './action-menu';
import type { FileRowProps } from './record-panel.types';

const ACTIONS = [COMMON_TEXT.DELETE] as const;

/** One file with its size, a download link and a menu. */
export function FileRow({ file, onDelete }: FileRowProps) {
  return (
    <li className="flex items-center gap-3 py-2">
      <File size={18} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{file.name}</p>
        <p className="text-muted text-xs">{formatFileSize(file.size)}</p>
      </div>
      <a
        href={file.url ?? undefined}
        download={file.name}
        // A file on the backend's own address opens in a new tab instead of replacing the app
        target="_blank"
        rel="noreferrer"
        aria-label={COMMON_TEXT.DOWNLOAD}
        aria-disabled={!file.url}
        title={COMMON_TEXT.DOWNLOAD}
        className="flex size-8 items-center justify-center rounded-md hover:bg-slate-100 aria-disabled:pointer-events-none aria-disabled:opacity-60"
      >
        <Download size={16} />
      </a>
      <ActionMenu label={COMMON_TEXT.FILE_ACTIONS} actions={ACTIONS} onSelect={onDelete} />
    </li>
  );
}
