import { LockKeyhole } from 'lucide-react';
import { NotesBlock } from '@/shared/components/ui/notes-block';
import { notify } from '@/shared/utils/notify';
import { useAddFinanceNoteMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditSectionProps } from './credit-props.types';

/** Notes for finance staff only; they never show on the sales timeline. */
export function FinanceNotesCard({ application }: CreditSectionProps) {
  const [addNote, { isLoading, error }] = useAddFinanceNoteMutation();

  return (
    <NotesBlock
      icon={LockKeyhole}
      title={CREDIT_TEXT.NOTES}
      addLabel={CREDIT_TEXT.ADD_NOTE}
      emptyText={CREDIT_TEXT.NO_NOTES}
      notes={application.notes}
      error={error}
      isSaving={isLoading}
      onAdd={(body) =>
        addNote({ lead_id: application.lead_id, body }).then(({ data }) => {
          if (data) notify.success(CREDIT_TEXT.NOTE_SAVED);
          return Boolean(data);
        })
      }
    />
  );
}
