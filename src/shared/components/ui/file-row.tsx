import { Download, File } from 'lucide-react';
import { useRef } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { dayOrDash } from '../../utils/display-value';
import { cn } from '../../utils/cn';
import { formatFileSize } from '../../utils/format-file-size';
import { ActionMenu } from './action-menu';
import type { FileRowProps } from './record-panel.types';

const ACTIONS = [COMMON_TEXT.NEW_VERSION, COMMON_TEXT.DELETE] as const;
/** Only the newest version is replaced. */
const EARLIER_ACTIONS = [COMMON_TEXT.DELETE] as const;

/** One file with its size, a download link and a menu. */
export function FileRow({ file, note, isReplaced = false, onReplace, onDelete }: FileRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <li className={cn('flex items-center gap-3 py-2', isReplaced && 'opacity-60')}>
      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={({ target }) => {
          const next = target.files?.[0];
          if (next) onReplace(next);
          target.value = '';
        }}
      />
      <File size={18} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm" title={file.name}>
          {file.name}
        </p>
        <p className="text-muted truncate text-xs">
          {[
            isReplaced && COMMON_TEXT.EARLIER_VERSION,
            note,
            formatFileSize(file.size),
            file.uploaded_by,
            dayOrDash(file.uploaded_at),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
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
      <ActionMenu
        label={COMMON_TEXT.FILE_ACTIONS}
        actions={isReplaced ? EARLIER_ACTIONS : ACTIONS}
        onSelect={(action) =>
          action === COMMON_TEXT.DELETE ? onDelete() : inputRef.current?.click()
        }
      />
    </li>
  );
}
