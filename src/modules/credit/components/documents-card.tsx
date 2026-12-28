import { Paperclip, Plus } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/shared/components/ui/button';
import { notify } from '@/shared/utils/notify';
import { useDeleteCreditDocumentMutation, useUploadCreditDocumentMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditSectionProps } from './credit-props.types';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { FileRow } from '@/shared/components/ui/file-row';

/** Files of the application: proof of income, job letter, statements and others. */
export function DocumentsCard({ application }: CreditSectionProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [upload, { isLoading }] = useUploadCreditDocumentMutation();
  const [remove] = useDeleteCreditDocumentMutation();
  const { documents } = application;

  const send = (file: File) => {
    void upload({ lead_id: application.lead_id, file }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(CREDIT_TEXT.UPLOADED),
    );
  };

  return (
    <InfoBlock
      icon={Paperclip}
      title={`${CREDIT_TEXT.DOCUMENTS} (${documents.length})`}
      action={
        <Button
          variant="dark"
          size="sm"
          disabled={isLoading}
          onClick={() => fileRef.current?.click()}
        >
          <Plus size={14} />
          {CREDIT_TEXT.UPLOAD}
        </Button>
      }
    >
      <input
        ref={fileRef}
        type="file"
        hidden
        onChange={({ target }) => {
          const file = target.files?.[0];
          if (file) send(file);
          target.value = '';
        }}
      />
      {documents.length === 0 ? (
        <p className="text-muted text-xs">{CREDIT_TEXT.NO_DOCUMENTS}</p>
      ) : (
        <ul className="divide-line flex flex-col divide-y [&>li]:py-0.5">
          {documents.map((document) => (
            <FileRow
              key={document.id}
              file={document}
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
    </InfoBlock>
  );
}
