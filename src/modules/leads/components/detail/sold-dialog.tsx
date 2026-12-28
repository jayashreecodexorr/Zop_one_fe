import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { LeadDialogProps } from './lead-detail.types';
import { SOLD_TEXT } from './lead-flow.constants';

/** Closes the lead as sold; the backend keeps its primary vehicle and the DMS makes the deal. */
export function SoldDialog({ lead, onClose }: LeadDialogProps) {
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={SOLD_TEXT.TITLE}
      submitLabel={SOLD_TEXT.TITLE}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        void updateLead({ id: lead.id, body: { status_code: 'sold' } }).then(({ data }) => {
          if (!data) return;
          notify.success(SOLD_TEXT.DONE);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted">{SOLD_TEXT.HINT}</p>
    </FormDialog>
  );
}
