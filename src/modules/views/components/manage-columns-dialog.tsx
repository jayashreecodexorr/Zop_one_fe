import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { DiscardDialog } from '@/shared/components/ui/discard-dialog';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { FormError } from '@/shared/components/ui/form';
import { SortableRows } from '@/shared/components/ui/sortable-rows';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { busyTextOf } from '@/shared/utils/busy-text';
import { notify } from '@/shared/utils/notify';
import { useGetColumnsQuery, useSaveColumnsMutation } from '../views.api';
import { COLUMNS_TEXT } from '../views.constants';
import type { ManageColumnsDialogProps } from '../views.types';
import { defaultKeysOf, isSameOrder, shownColumnsOf } from '../views.utils';

/** The order of the columns a table shows, for the logged-in user. */
export function ManageColumnsDialog({ list, onClose }: ManageColumnsDialogProps) {
  const { data: columns, error, refetch } = useGetColumnsQuery(list);
  const [saveColumns, { isLoading, error: saveError }] = useSaveColumnsMutation();
  const [draft, setDraft] = useState<string[]>();
  const [isAsking, setIsAsking] = useState(false);
  const selected = draft ?? columns?.selected ?? [];
  const isChanged = columns !== undefined && !isSameOrder(selected, columns.selected);

  const save = async () => {
    const result = await saveColumns({ list, selected });
    if (result.error) return;
    notify.success(COLUMNS_TEXT.SAVED);
    onClose();
  };

  return (
    <Dialog
      title={COLUMNS_TEXT.TITLE}
      subtitle={COLUMNS_TEXT.SUBTITLE}
      isLocked={isLoading}
      onClose={() => (isChanged ? setIsAsking(true) : onClose())}
    >
      {!columns && !error && <RowsSkeleton rows={8} />}
      {!columns && error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {columns && (
        <div className="border-line min-h-0 flex-auto overflow-x-hidden overflow-y-auto rounded-xl border">
          <SortableRows
            label={COLUMNS_TEXT.SHOWN}
            items={shownColumnsOf({ available: columns.available, selected })}
            idOf={({ key }) => key}
            nameOf={({ label }) => label}
            isRowDraggable
            onReorder={(next) => setDraft(next.map(({ key }) => key))}
          >
            {({ label }, index) => (
              <>
                <span className="text-muted w-5 text-right text-xs">{index + 1}</span>
                <span className="flex h-10 min-w-0 flex-1 items-center font-medium">
                  <span className="truncate">{label}</span>
                </span>
              </>
            )}
          </SortableRows>
        </div>
      )}
      <div className="mt-3 empty:hidden">
        <FormError message={saveError?.message} />
      </div>
      <footer className="mt-4 flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          disabled={isLoading || !columns}
          onClick={() => columns && setDraft(defaultKeysOf(columns.available))}
          className="mr-auto"
        >
          {COLUMNS_TEXT.RESET}
        </Button>
        <Button variant="outline" disabled={isLoading} onClick={onClose}>
          {COMMON_TEXT.CANCEL}
        </Button>
        <Button disabled={isLoading || !isChanged} onClick={() => void save()}>
          {isLoading ? busyTextOf(COMMON_TEXT.SAVE) : COMMON_TEXT.SAVE}
        </Button>
      </footer>
      {isAsking && <DiscardDialog onDiscard={onClose} onClose={() => setIsAsking(false)} />}
    </Dialog>
  );
}
