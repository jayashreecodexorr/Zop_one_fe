import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import {
  useAddAppraisalPhotoMutation,
  useDeleteAppraisalDocumentMutation,
} from '../appraisals.api';
import { APPRAISAL_TEXT as TEXT } from '../appraisals.constants';
import { photoCaptions } from '../appraisals.utils';
import type { PhotoView } from '../appraisals.types';
import type { AppraisalEditProps } from './appraisal-props.types';

/** Adds photos of one side of the vehicle, and removes wrong ones. */
export function PhotoDialog({ appraisal, onClose }: AppraisalEditProps) {
  const { id, photo_items: photos } = appraisal;
  const { labelOf, optionsOf } = useLeadOptions();
  const [view, setView] = useState<PhotoView>('front');
  const [files, setFiles] = useState<File[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [addPhoto, { error }] = useAddAppraisalPhotoMutation();
  const [remove, removing] = useDeleteAppraisalDocumentMutation();
  const captions = photoCaptions(photos, (code) => labelOf('photo_view', code));

  const save = async () => {
    setIsSaving(true);
    // One after the other, so the photos keep their order; a failed one stays in the list
    for (const [index, file] of files.entries()) {
      const { data } = await addPhoto({ id, file, view_code: view });
      if (!data) {
        setFiles(files.slice(index));
        setIsSaving(false);
        return;
      }
    }
    notify.success(TEXT.PHOTO_ADDED);
    onClose();
  };

  return (
    <FormDialog
      title={TEXT.PHOTOS_TITLE}
      submitLabel={TEXT.ADD_PHOTOS}
      error={error ?? removing.error}
      isBusy={isSaving || removing.isLoading}
      isDisabled={files.length === 0}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.PHOTO_VIEW}
          options={optionsOf('photo_view', view)}
          value={view}
          onChange={(next) => next && setView(next)}
        />
        <label className="flex flex-col gap-1.5 text-xs font-medium">
          {TEXT.PHOTO_FILES}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={({ target }) => setFiles([...(target.files ?? [])])}
            className="border-line h-10 rounded-xl border bg-white px-3 py-2 text-sm font-normal"
          />
        </label>
      </div>
      {photos.length === 0 ? (
        <p className="text-muted text-xs">{TEXT.NO_PHOTOS}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.id} className="flex flex-col gap-1">
              {photo.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.url}
                  alt={captions[index] ?? ''}
                  className="aspect-[4/3] w-full rounded-md bg-slate-100 object-cover"
                />
              )}
              <span className="flex items-center justify-between gap-1 text-xs">
                <span className="truncate">{captions[index]}</span>
                <IconButton
                  icon={Trash2}
                  label={`${TEXT.REMOVE_PHOTO}: ${captions[index]}`}
                  iconSize={14}
                  className="size-6!"
                  disabled={removing.isLoading || isSaving}
                  onClick={() =>
                    void remove({ id, document_id: photo.id }).then(
                      ({ data }) => data && notify.success(TEXT.PHOTO_REMOVED),
                    )
                  }
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </FormDialog>
  );
}
