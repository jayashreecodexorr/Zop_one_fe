import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateTestDriveMutation } from '../vehicle-interest.api';
import { FEEDBACK_MAX, VEHICLE_INTEREST_TEXT as TEXT } from '../vehicle-interest.constants';
import type { CompleteDriveDialogProps } from './vehicle-interest-props.types';

const DRIVE_MS = 30 * 60_000;

/** It ends now; it started when it was booked, or half an hour ago when that is still to come. */
const timesOf = ({
  started_at: started,
  scheduled_at: booked,
}: CompleteDriveDialogProps['drive']) => {
  const now = Date.now();
  const start = new Date(started ?? booked ?? now - DRIVE_MS).getTime();
  return {
    started: localDateTime(new Date(start < now ? start : now - DRIVE_MS)),
    ended: localDateTime(new Date(now)),
  };
};

/** The drive took place: when, and what the customer said after it. */
export function CompleteDriveDialog({ drive, onClose }: CompleteDriveDialogProps) {
  const [times, setTimes] = useState(() => timesOf(drive));
  const [feedback, setFeedback] = useState(drive.feedback ?? '');
  const [updateDrive, { isLoading, error }] = useUpdateTestDriveMutation();
  const { started, ended } = times;
  const isEndWrong = started !== '' && ended !== '' && ended < started;

  return (
    <FormDialog
      title={TEXT.COMPLETE_TITLE}
      submitLabel={TEXT.COMPLETE}
      error={error}
      isBusy={isLoading}
      isDisabled={!started || !ended || isEndWrong}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          status: 'completed',
          started_at: new Date(started).toISOString(),
          completed_at: new Date(ended).toISOString(),
          feedback: feedback.trim() || null,
        } as const;
        void updateDrive({ id: drive.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(TEXT.COMPLETED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        type="datetime-local"
        label={TEXT.STARTED_AT}
        value={started}
        onChange={({ target }) => setTimes({ ...times, started: target.value })}
      />
      <TextField
        type="datetime-local"
        label={TEXT.ENDED_AT}
        value={ended}
        error={isEndWrong ? TEXT.END_FIRST : undefined}
        onChange={({ target }) => setTimes({ ...times, ended: target.value })}
      />
      <label className="flex flex-col gap-1.5 text-xs font-medium">
        {TEXT.FEEDBACK}
        <textarea
          value={feedback}
          maxLength={FEEDBACK_MAX}
          placeholder={TEXT.FEEDBACK_HINT}
          onChange={({ target }) => setFeedback(target.value)}
          className="border-line placeholder:text-muted min-h-24 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
        />
      </label>
    </FormDialog>
  );
}
