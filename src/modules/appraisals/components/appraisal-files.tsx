import { LockKeyhole, Paperclip, Plus } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/shared/components/ui/button';
import { FileRow } from '@/shared/components/ui/file-row';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { NotesBlock } from '@/shared/components/ui/notes-block';
import { notify } from '@/shared/utils/notify';
import {
  useAddAppraisalNoteMutation,
  useDeleteAppraisalDocumentMutation,
  useUploadAppraisalDocumentMutation,
} from '../appraisals.api';
import { APPRAISAL_TEXT } from '../appraisals.constants';
import type { AppraisalSectionProps } from './appraisal-props.types';

/** Ownership papers, payoff statement and reports, then the appraiser's notes. */
export function AppraisalFiles({ appraisal }: AppraisalSectionProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [upload, { isLoading }] = useUploadAppraisalDocumentMutation();
  const [remove] = useDeleteAppraisalDocumentMutation();
  const [addNote, noting] = useAddAppraisalNoteMutation();
  const { documents, id } = appraisal;

  return (
    <>
      <InfoBlock
        icon={Paperclip}
        title={`${APPRAISAL_TEXT.DOCUMENTS} (${documents.length})`}
        action={
          <Button
            variant="dark"
            size="sm"
            disabled={isLoading}
            onClick={() => fileRef.current?.click()}
          >
            <Plus size={14} />
            {APPRAISAL_TEXT.UPLOAD}
          </Button>
        }
      >
        <input
          ref={fileRef}
          type="file"
          hidden
          onChange={({ target }) => {
            const file = target.files?.[0];
            if (file) {
              void upload({ id, file }).then(({ error }) =>
                error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.UPLOADED),
              );
            }
            target.value = '';
          }}
        />
        {documents.length === 0 ? (
          <p className="text-muted text-xs">{APPRAISAL_TEXT.NO_DOCUMENTS}</p>
        ) : (
          <ul className="divide-line flex flex-col divide-y [&>li]:py-0 [&>li>div]:flex [&>li>div]:items-baseline [&>li>div]:gap-2 [&>li>div>p:last-child]:shrink-0">
            {documents.map((document) => (
              <FileRow
                key={document.id}
                file={document}
                onDelete={() =>
                  void remove({ id, document_id: document.id }).then(({ error }) =>
                    error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.DELETED),
                  )
                }
              />
            ))}
          </ul>
        )}
      </InfoBlock>
      <NotesBlock
        icon={LockKeyhole}
        title={APPRAISAL_TEXT.NOTES}
        addLabel={APPRAISAL_TEXT.ADD_NOTE}
        emptyText={APPRAISAL_TEXT.NO_NOTES}
        notes={appraisal.notes}
        error={noting.error}
        isSaving={noting.isLoading}
        onAdd={(body) =>
          addNote({ id, body }).then(({ data }) => {
            if (data) notify.success(APPRAISAL_TEXT.NOTE_SAVED);
            return Boolean(data);
          })
        }
      />
    </>
  );
}
