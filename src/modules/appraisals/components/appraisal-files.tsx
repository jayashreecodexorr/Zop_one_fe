import { LockKeyhole, Paperclip, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { FileRow } from '@/shared/components/ui/file-row';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { NotesBlock } from '@/shared/components/ui/notes-block';
import { isReplaced } from '@/shared/utils/file-versions';
import { notify } from '@/shared/utils/notify';
import {
  useAddAppraisalNoteMutation,
  useDeleteAppraisalDocumentMutation,
  useUploadAppraisalDocumentMutation,
} from '../appraisals.api';
import { APPRAISAL_FILE_OPTIONS, APPRAISAL_TEXT } from '../appraisals.constants';
import type { AppraisalSectionProps } from './appraisal-props.types';
import { UploadDialog } from './upload-dialog';

const nameOf = (category: string): string =>
  APPRAISAL_FILE_OPTIONS.find(({ value }) => value === category)?.label ?? '';

/** Ownership papers, payoff statement and reports, then the appraiser's notes. */
export function AppraisalFiles({ appraisal }: AppraisalSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [upload] = useUploadAppraisalDocumentMutation();
  const [remove] = useDeleteAppraisalDocumentMutation();
  const [addNote, noting] = useAddAppraisalNoteMutation();
  const { documents, id } = appraisal;

  return (
    <>
      <InfoBlock
        icon={Paperclip}
        title={`${APPRAISAL_TEXT.DOCUMENTS} (${documents.length})`}
        action={
          <Button variant="dark" size="sm" onClick={() => setIsUploading(true)}>
            <Plus size={14} />
            {APPRAISAL_TEXT.UPLOAD}
          </Button>
        }
      >
        {documents.length === 0 ? (
          <p className="text-muted text-xs">{APPRAISAL_TEXT.NO_DOCUMENTS}</p>
        ) : (
          <ul className="divide-line flex flex-col divide-y [&>li]:py-0.5">
            {documents.map((document) => (
              <FileRow
                key={document.id}
                file={document}
                note={nameOf(document.category)}
                isReplaced={isReplaced(documents, document)}
                onReplace={(file) =>
                  void upload({
                    id,
                    file,
                    category: document.category,
                    previous_file_id: document.id,
                  }).then(({ error }) =>
                    error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.UPLOADED),
                  )
                }
                onDelete={() =>
                  void remove({ id, document_id: document.id }).then(({ error }) =>
                    error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.DELETED),
                  )
                }
              />
            ))}
          </ul>
        )}
        {isUploading && (
          <UploadDialog appraisal={appraisal} onClose={() => setIsUploading(false)} />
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
