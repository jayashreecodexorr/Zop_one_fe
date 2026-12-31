import { Paperclip, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { FileRow } from '@/shared/components/ui/file-row';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { isReplaced } from '@/shared/utils/file-versions';
import { notify } from '@/shared/utils/notify';
import { useDeleteCreditDocumentMutation, useUploadCreditDocumentMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditDocument } from '../credit.types';
import type { CreditSectionProps } from './credit-props.types';
import { UploadDialog } from './upload-dialog';

/** Files of the applicants, each with its type: consent, credit reports, income, job letters and others. */
export function DocumentsCard({ application }: CreditSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [upload] = useUploadCreditDocumentMutation();
  const [remove] = useDeleteCreditDocumentMutation();
  const { labelOf } = useLeadOptions();
  const { documents, applicants } = application;

  /** The type, and whose file it is when there is a co-applicant. */
  const noteOf = ({ category, applicant_id: applicantId }: CreditDocument): string => {
    const owner = applicants.length > 1 && applicants.find(({ id }) => id === applicantId);
    return [labelOf('credit_file_category', category), owner && owner.first_name]
      .filter(Boolean)
      .join(' · ');
  };

  const replace = (document: CreditDocument, file: File) =>
    void upload({
      lead_id: application.lead_id,
      applicant_id: document.applicant_id,
      category: document.category,
      file,
      previous_file_id: document.id,
    }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(CREDIT_TEXT.UPLOADED),
    );

  return (
    <InfoBlock
      icon={Paperclip}
      title={`${CREDIT_TEXT.DOCUMENTS} (${documents.length})`}
      action={
        <Button variant="dark" size="sm" onClick={() => setIsUploading(true)}>
          <Plus size={14} />
          {CREDIT_TEXT.UPLOAD}
        </Button>
      }
    >
      {documents.length === 0 ? (
        <p className="text-muted text-xs">{CREDIT_TEXT.NO_DOCUMENTS}</p>
      ) : (
        <ul className="divide-line flex flex-col divide-y [&>li]:py-0.5">
          {documents.map((document) => (
            <FileRow
              key={document.id}
              file={document}
              note={noteOf(document)}
              isReplaced={isReplaced(documents, document)}
              onReplace={(file) => replace(document, file)}
              onDelete={() =>
                void remove({ lead_id: application.lead_id, document_id: document.id }).then(
                  ({ error }) =>
                    error ? notify.error(error.message) : notify.success(CREDIT_TEXT.DELETED),
                )
              }
            />
          ))}
        </ul>
      )}
      {isUploading && (
        <UploadDialog application={application} onClose={() => setIsUploading(false)} />
      )}
    </InfoBlock>
  );
}
