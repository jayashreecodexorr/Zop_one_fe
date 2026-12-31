import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { FileField } from '@/shared/components/ui/file-field';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useUploadCreditDocumentMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditFileCategory } from '../credit.types';
import type { UploadDialogProps } from './applicant-form.types';

/** A file with its type, for one of the applicants. */
export function UploadDialog({ application, onClose }: UploadDialogProps) {
  const { applicants, lead_id: leadId } = application;
  const [applicantId, setApplicantId] = useState(applicants[0]?.id ?? '');
  const [category, setCategory] = useState<CreditFileCategory>('income_proof');
  const [file, setFile] = useState<File | null>(null);
  const [upload, { isLoading, error }] = useUploadCreditDocumentMutation();
  const { optionsOf } = useLeadOptions();

  return (
    <FormDialog
      title={CREDIT_TEXT.UPLOAD_TITLE}
      submitLabel={CREDIT_TEXT.UPLOAD}
      error={error}
      isBusy={isLoading}
      isDisabled={!file}
      onSubmit={(event) => {
        event.preventDefault();
        if (!file) return;
        void upload({ lead_id: leadId, applicant_id: applicantId, category, file }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(CREDIT_TEXT.UPLOADED);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      <SelectField
        label={CREDIT_TEXT.FILE_TYPE}
        options={optionsOf('credit_file_category', category)}
        value={category}
        onChange={(value) => value && setCategory(value)}
        isRequired
      />
      {applicants.length > 1 && (
        <SelectField
          label={CREDIT_TEXT.FILE_FOR}
          options={applicants.map(({ id, first_name: first, last_name: last }) => ({
            value: id,
            label: `${first} ${last}`.trim(),
          }))}
          value={applicantId}
          onChange={setApplicantId}
          isRequired
        />
      )}
      <FileField label={CREDIT_TEXT.FILE} file={file} onChange={setFile} isRequired />
    </FormDialog>
  );
}
