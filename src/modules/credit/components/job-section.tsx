import { Briefcase, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { textOrDash } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { APPLICANT_FORM_TEXT as TEXT, APPLICANT_LIMITS } from '../applicant-form.constants';
import { jobsBodyOf, jobsOf, newJob, withRow } from '../applicant-rows.utils';
import { useSaveApplicantMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import { formatMonths } from '../credit.utils';
import { JobDialog } from './job-dialog';
import type { JobForm, RowDialogState, RowSectionProps } from './applicant-form.types';
import { RemoveRowDialog, RowMenu } from './row-actions';

/** The jobs of an applicant, with Add employment; the 3 dots change or remove one. */
export function JobSection({ lead_id: leadId, applicant }: RowSectionProps) {
  const [dialog, setDialog] = useState<RowDialogState<JobForm>>();
  const [save, { isLoading, error, reset }] = useSaveApplicantMutation();
  const { labelOf } = useLeadOptions();
  const rows = jobsOf(applicant);

  const open = (type: RowDialogState<JobForm>['type'], row: JobForm) => {
    // An error of the dialog before must not show in this one
    reset();
    setDialog({ type, row });
  };
  const close = () => setDialog(undefined);
  const saveRows = (next: JobForm[]) => {
    const body = { employment: jobsBodyOf(next) };
    void save({ lead_id: leadId, applicant_id: applicant.id, body }).then(({ data }) => {
      if (!data) return;
      notify.success(CREDIT_TEXT.SAVED);
      close();
    });
  };

  return (
    <InfoBlock
      icon={Briefcase}
      title={CREDIT_TEXT.EMPLOYMENT}
      action={
        rows.length < APPLICANT_LIMITS.ROWS && (
          <Button
            variant="outline"
            size="sm"
            className="border-transparent"
            onClick={() => open('form', newJob(rows.length ? 'previous' : 'current'))}
          >
            <Plus size={14} />
            {TEXT.ADD_JOB}
          </Button>
        )
      }
    >
      {applicant.employment.length === 0 ? (
        <p className="text-muted text-xs">{CREDIT_TEXT.NO_EMPLOYMENT}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 text-sm">
          {applicant.employment.map((job) => {
            const row = rows.find(({ key }) => key === job.id);
            return (
              <div key={job.id} className="flex min-w-0 items-start gap-2">
                <div className="min-w-0">
                  <p className="text-muted text-xs">
                    {job.period === 'current'
                      ? CREDIT_TEXT.CURRENT_EMPLOYER
                      : CREDIT_TEXT.PREVIOUS_EMPLOYER}
                  </p>
                  <p>{textOrDash(job.employer_name)}</p>
                  <p>
                    {[job.occupation, labelOf('employment_type', job.employment_type)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p>
                    {[
                      job.duration_months !== null && formatMonths(job.duration_months),
                      job.employer_phone,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                {row && (
                  <RowMenu
                    label={row.employer_name || CREDIT_TEXT.EMPLOYMENT}
                    onEdit={() => open('form', row)}
                    onRemove={() => open('remove', row)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
      {dialog?.type === 'form' && (
        <JobDialog
          row={dialog.row}
          isNew={!rows.some(({ key }) => key === dialog.row.key)}
          isLoading={isLoading}
          error={error}
          onSave={(row) => saveRows(withRow(rows, row))}
          onClose={close}
        />
      )}
      {dialog?.type === 'remove' && (
        <RemoveRowDialog
          title={TEXT.REMOVE_JOB}
          name={dialog.row.employer_name || CREDIT_TEXT.EMPLOYMENT}
          isLoading={isLoading}
          error={error?.message}
          onConfirm={() => saveRows(rows.filter(({ key }) => key !== dialog.row.key))}
          onClose={close}
        />
      )}
    </InfoBlock>
  );
}
