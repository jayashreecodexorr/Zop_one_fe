import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { useGetVehicleInterestsQuery } from '../vehicle-interest.api';
import { NOT_FOR_DRIVE, VEHICLE_INTEREST_TEXT as TEXT } from '../vehicle-interest.constants';
import { TestDriveDialog } from './test-drive-dialog';
import type { DriveQuestionProps } from './vehicle-interest-props.types';

/**
 * After an appointment for a test drive: books the vehicle too, only when the user says yes. Closes by
 * itself when a drive is booked already, or when the vehicles of the lead cannot be loaded.
 */
export function DriveQuestion({ leadId, startsAt, onClose }: DriveQuestionProps) {
  const { data: vehicles, isFetching, isError } = useGetVehicleInterestsQuery(leadId);
  const [isBooking, setIsBooking] = useState(false);
  const hasDrive = vehicles?.some(({ test_drives: drives }) =>
    drives.some(({ status }) => status === 'booked' || status === 'in_progress'),
  );
  const isSettled = !isFetching && !isBooking;
  const isSkipped = isSettled && (isError || hasDrive === true);

  useEffect(() => {
    if (isSkipped) onClose();
  }, [isSkipped, onClose]);

  if (!vehicles || isSkipped || (isFetching && !isBooking)) return null;

  const choices = vehicles.filter(({ status }) => !NOT_FOR_DRIVE.includes(status));
  const [first] = choices;

  if (isBooking && first) {
    return (
      <TestDriveDialog vehicle={first} choices={choices} startsAt={startsAt} onClose={onClose} />
    );
  }
  return (
    <Dialog title={TEXT.ASK_TITLE} onClose={onClose}>
      <p className="text-muted">{first ? TEXT.ASK_HINT : TEXT.ASK_NO_VEHICLE}</p>
      <footer className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {TEXT.ASK_NO}
        </Button>
        {first ? (
          <Button onClick={() => setIsBooking(true)}>{TEXT.ASK_YES}</Button>
        ) : (
          <ButtonLink href={editLeadPath(leadId)}>{TEXT.ADD_VEHICLE}</ButtonLink>
        )}
      </footer>
    </Dialog>
  );
}
