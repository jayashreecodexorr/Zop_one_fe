import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { SoldDialogProps } from './lead-detail.types';
import { WON_LEAD } from './lead-flow.constants';

/** Closes the lead as sold (its primary vehicle is kept and the DMS makes the deal) or as acquired. */
export function SoldDialog({ lead, status = 'sold', onClose }: SoldDialogProps) {
  const { title, text, done } = WON_LEAD[status];
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={title}
      submitLabel={title}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        void updateLead({ id: lead.id, body: { status_code: status } }).then(({ data }) => {
          if (!data) return;
          notify.success(done);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted">{text}</p>
    </FormDialog>
  );
}
