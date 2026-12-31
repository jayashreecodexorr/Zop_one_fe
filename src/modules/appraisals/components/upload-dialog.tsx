import { useState } from 'react';
import { FileField } from '@/shared/components/ui/file-field';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useUploadAppraisalDocumentMutation } from '../appraisals.api';
import { APPRAISAL_FILE_OPTIONS, APPRAISAL_TEXT } from '../appraisals.constants';
import type { UploadDialogProps } from './appraisal-props.types';

/** Adds the ownership document, the inspection report or another paper of the vehicle. */
export function UploadDialog({ appraisal, onClose }: UploadDialogProps) {
  const [category, setCategory] = useState('vehicle_ownership');
  const [file, setFile] = useState<File | null>(null);
  const [upload, { isLoading, error }] = useUploadAppraisalDocumentMutation();

  return (
    <FormDialog
      title={APPRAISAL_TEXT.UPLOAD_TITLE}
      submitLabel={APPRAISAL_TEXT.UPLOAD}
      error={error}
      isBusy={isLoading}
      isDisabled={!file}
      onSubmit={(event) => {
        event.preventDefault();
        if (!file) return;
        void upload({ id: appraisal.id, file, category }).then(({ data }) => {
          if (!data) return;
          notify.success(APPRAISAL_TEXT.UPLOADED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={APPRAISAL_TEXT.FILE_TYPE}
        options={APPRAISAL_FILE_OPTIONS}
        value={category}
        onChange={setCategory}
        isRequired
      />
      <FileField label={APPRAISAL_TEXT.FILE} file={file} onChange={setFile} isRequired />
    </FormDialog>
  );
}
