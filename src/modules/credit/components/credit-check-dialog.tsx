import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { FileField } from '@/shared/components/ui/file-field';
import { SelectField } from '@/shared/components/ui/select';
import { TextAreaField } from '@/shared/components/ui/text-area-field';
import { TEXTAREA_MAX } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { checkBodyOf, checkErrors, checkFormOf } from '../credit-check.utils';
import { useSaveApplicantMutation, useUploadCreditDocumentMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditFileCategory } from '../credit.types';
import type { CreditCheckDialogProps, CreditCheckForm } from './applicant-form.types';
import { BureauFields } from './bureau-fields';

/** The consent of an applicant and, once it is granted, what the bureaus answered. */
export function CreditCheckDialog({ application, applicant, onClose }: CreditCheckDialogProps) {
  const [form, setForm] = useState<CreditCheckForm>(() => checkFormOf(applicant));
  const [isChecked, setIsChecked] = useState(false);
  const [upload, uploading] = useUploadCreditDocumentMutation();
  const [save, saving] = useSaveApplicantMutation();
  const { optionsOf } = useLeadOptions();
  const files = application.documents.filter(({ applicant_id: id }) => id === applicant.id);
  const errors = isChecked ? checkErrors(form, files) : {};
  const isGranted = form.consent_status === 'granted';
  const change = (patch: Partial<CreditCheckForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  /** False when the upload failed. A file that is stored is not sent again on the next try. */
  const send = async (category: CreditFileCategory, file: File | null, done: () => void) => {
    if (!file) return true;
    const { data } = await upload({
      lead_id: application.lead_id,
      applicant_id: applicant.id,
      category,
      file,
    });
    if (data) done();
    return Boolean(data);
  };

  const submit = async () => {
    if (isGranted) {
      const isEvidenceSent = await send('consent_evidence', form.consent_file, () =>
        change({ consent_file: null }),
      );
      const isReportSent =
        isEvidenceSent &&
        (await send('credit_reports', form.report_file, () => change({ report_file: null })));
      if (!isReportSent) return;
    }
    const { data } = await save({
      lead_id: application.lead_id,
      applicant_id: applicant.id,
      body: checkBodyOf(form),
    });
    if (!data) return;
    notify.success(CREDIT_TEXT.SAVED);
    onClose();
  };

  return (
    <FormDialog
      title={CREDIT_TEXT.CREDIT_CHECK}
      submitLabel={CREDIT_TEXT.SAVE}
      error={uploading.error ?? saving.error}
      isBusy={uploading.isLoading || saving.isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (Object.keys(checkErrors(form, files)).length === 0) void submit();
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={CREDIT_TEXT.CONSENT}
          options={optionsOf('consent_status', form.consent_status)}
          value={form.consent_status}
          onChange={(status) => status && change({ consent_status: status })}
          isRequired
        />
        {isGranted ? (
          <>
            <FileField
              label={CREDIT_TEXT.CONSENT_FILE}
              file={form.consent_file}
              error={errors.consent_file}
              isRequired={!files.some(({ category }) => category === 'consent_evidence')}
              onChange={(file) => change({ consent_file: file })}
            />
            <BureauFields form={form} errors={errors} onChange={change} />
          </>
        ) : (
          <p className="text-muted self-end pb-2 text-xs">{CREDIT_TEXT.CONSENT_FIRST}</p>
        )}
        <div className="sm:col-span-2">
          <TextAreaField
            label={CREDIT_TEXT.CREDIT_COMMENTS}
            rows={2}
            maxLength={TEXTAREA_MAX}
            value={form.credit_comments}
            onChange={({ target }) => change({ credit_comments: target.value })}
          />
        </div>
      </div>
    </FormDialog>
  );
}
