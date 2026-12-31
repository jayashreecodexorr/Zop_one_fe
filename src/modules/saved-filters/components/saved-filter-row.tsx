import { Check, Pencil, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { cn } from '@/shared/utils/cn';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { SavedFilterRowProps } from '../saved-filters.types';

/** One saved filter in the menu: a click opens it, the icons change it. */
export function SavedFilterRow({ name, isOpen, onOpen, onRename, onDelete }: SavedFilterRowProps) {
  return (
    <li className="flex items-center gap-0.5 rounded-lg pr-1 hover:bg-slate-50">
      <button
        type="button"
        aria-current={isOpen}
        onClick={onOpen}
        className="flex h-9 min-w-0 flex-1 items-center gap-2 px-2 text-left"
      >
        <Check size={15} className={cn('shrink-0', !isOpen && 'invisible')} />
        <span className={cn('truncate', isOpen && 'font-semibold')}>{name}</span>
        {!onDelete && <span className="text-muted text-xs">{SAVED_FILTER_TEXT.SYSTEM}</span>}
      </button>
      {onRename && (
        <IconButton
          icon={Pencil}
          iconSize={15}
          label={`${SAVED_FILTER_TEXT.RENAME}: ${name}`}
          onClick={onRename}
        />
      )}
      {onDelete && (
        <IconButton
          icon={Trash2}
          iconSize={15}
          label={`${SAVED_FILTER_TEXT.DELETE}: ${name}`}
          onClick={onDelete}
          className="hover:text-danger"
        />
      )}
    </li>
  );
}
