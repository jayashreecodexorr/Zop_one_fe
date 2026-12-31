import { ChevronDown, Menu } from 'lucide-react';
import { useState } from 'react';
import { useCloseOutside } from '@/shared/hooks/use-close-outside';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import { DeleteFilterDialog } from './delete-filter-dialog';
import type { SavedFilterDialogState, SavedFilterMenuProps } from '../saved-filters.types';
import { RenameFilterDialog } from './rename-filter-dialog';
import { SavedFilterRow } from './saved-filter-row';

/** The first item of the filter bar: the user's own filters, and the whole list without any. */
export function SavedFilterMenu({ allLabel, saved, openId, onOpen }: SavedFilterMenuProps) {
  const menuRef = useCloseOutside();
  const [dialog, setDialog] = useState<SavedFilterDialogState>();

  const open = saved.find(({ id }) => id === openId);
  const closeMenu = () => menuRef.current?.removeAttribute('open');

  const openView = (id?: string) => {
    onOpen(id);
    closeMenu();
  };
  const ask = (next: SavedFilterDialogState) => {
    closeMenu();
    setDialog(next);
  };

  return (
    <>
      <details ref={menuRef} className="relative">
        <summary
          aria-label={SAVED_FILTER_TEXT.TITLE}
          className="border-line flex h-8.5 cursor-pointer list-none items-center gap-2 rounded-md border bg-white px-3 text-button font-semibold"
        >
          <Menu size={16} />
          <span className="max-w-48 truncate">{open?.name ?? allLabel}</span>
          <ChevronDown size={16} className="text-muted" />
        </summary>
        <div className="border-line absolute top-full left-0 z-20 mt-1 w-88 max-w-[calc(100vw-16px)] rounded-xl border bg-white p-1.5 shadow-lg">
          <p className="text-muted px-2 py-1.5 text-micro font-semibold tracking-wider uppercase">
            {SAVED_FILTER_TEXT.TITLE}
          </p>
          <ul className="max-h-72 overflow-y-auto">
            <SavedFilterRow name={allLabel} isOpen={!open} onOpen={() => openView()} />
            {saved.map((filter) => (
              <SavedFilterRow
                key={filter.id}
                name={filter.name}
                isOpen={filter.id === open?.id}
                onOpen={() => openView(filter.id)}
                onRename={() => ask({ kind: 'rename', filter })}
                onDelete={() => ask({ kind: 'delete', filter })}
              />
            ))}
          </ul>
          {saved.length === 0 && (
            <p className="text-muted px-2 py-2 text-xs">{SAVED_FILTER_TEXT.EMPTY}</p>
          )}
        </div>
      </details>
      {dialog?.kind === 'rename' && (
        <RenameFilterDialog filter={dialog.filter} onClose={() => setDialog(undefined)} />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteFilterDialog
          filter={dialog.filter}
          onDeleted={() => {
            // Without the open filter the page shows the whole list again
            if (dialog.filter.id === openId) onOpen();
          }}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  );
}
