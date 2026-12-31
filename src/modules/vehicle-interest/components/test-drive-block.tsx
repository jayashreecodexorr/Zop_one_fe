import { CircleCheck, Plus, SteeringWheel } from 'lucide-react';
import { useState } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { formatDay, formatTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateTestDriveMutation } from '../vehicle-interest.api';
import {
  DRIVE_ACTIONS,
  TEST_DRIVE_STATUSES,
  VEHICLE_INTEREST_TEXT,
} from '../vehicle-interest.constants';
import { CompleteDriveDialog } from './complete-drive-dialog';
import { PanelSection } from './panel-section';
import { TestDriveDialog } from './test-drive-dialog';
import type { DriveAction, InterestSectionProps } from './vehicle-interest-props.types';

/** The latest test drive and what the customer said. */
export function TestDriveBlock({ vehicle }: InterestSectionProps) {
  const [isScheduling, setIsScheduling] = useState(false);
  const [action, setAction] = useState<DriveAction>();
  const [updateDrive, { isLoading, error }] = useUpdateTestDriveMutation();
  const [drive] = vehicle.test_drives;
  const driveAt = drive && (drive.completed_at ?? drive.started_at ?? drive.scheduled_at);
  // What was said after the drive, or else the note on the interest
  const feedback =
    vehicle.test_drives.find(({ status }) => status === 'completed')?.feedback ?? vehicle.feedback;

  const close = () => setAction(undefined);

  const cancel = (id: string) =>
    void updateDrive({ id, body: { status: 'cancelled' } }).then(({ data }) => {
      if (!data) return;
      notify.success(VEHICLE_INTEREST_TEXT.DRIVE_CANCELLED);
      close();
    });

  return (
    <>
      <PanelSection
        icon={SteeringWheel}
        title={VEHICLE_INTEREST_TEXT.TEST_DRIVE}
        isIndented
        badge={
          drive && (
            <Badge
              tone={TEST_DRIVE_STATUSES[drive.status].tone}
              {...(drive.status === 'completed' && { icon: CircleCheck })}
            >
              {TEST_DRIVE_STATUSES[drive.status].label}
            </Badge>
          )
        }
        action={
          <Button
            variant="outline"
            size="sm"
            className="h-7!"
            onClick={() => setIsScheduling(true)}
          >
            <Plus size={14} />
            {VEHICLE_INTEREST_TEXT.SCHEDULE}
          </Button>
        }
      >
        <div className="flex flex-col gap-1.5">
          {drive ? (
            <div className="flex items-center gap-1">
              <p className="min-w-0 flex-1 truncate text-sm font-medium">
                {driveAt && `${formatDay(driveAt)} · ${formatTime(driveAt)} · `}
                {drive.employee_name}
                {drive.appointment_id && ` · ${VEHICLE_INTEREST_TEXT.LINKED}`}
              </p>
              {(drive.status === 'booked' || drive.status === 'in_progress') && (
                <ActionMenu
                  label={VEHICLE_INTEREST_TEXT.DRIVE_MENU}
                  actions={DRIVE_ACTIONS}
                  onSelect={setAction}
                />
              )}
            </div>
          ) : (
            <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.NO_TEST_DRIVE}</p>
          )}
          {feedback && (
            <div className="min-w-0">
              <p className="text-muted text-label">{VEHICLE_INTEREST_TEXT.FEEDBACK}</p>
              <p className="text-sm">{feedback}</p>
            </div>
          )}
        </div>
      </PanelSection>
      {isScheduling && <TestDriveDialog vehicle={vehicle} onClose={() => setIsScheduling(false)} />}
      {drive && action === 'Complete' && <CompleteDriveDialog drive={drive} onClose={close} />}
      {drive && action === 'Reschedule' && (
        <TestDriveDialog vehicle={vehicle} drive={drive} onClose={close} />
      )}
      {drive && action === 'Cancel test drive' && (
        <ConfirmDialog
          title={VEHICLE_INTEREST_TEXT.CANCEL_DRIVE}
          confirmLabel={VEHICLE_INTEREST_TEXT.CANCEL_DRIVE}
          isDanger
          isLoading={isLoading}
          error={error?.message}
          onConfirm={() => cancel(drive.id)}
          onClose={close}
        >
          <p>{VEHICLE_INTEREST_TEXT.CANCEL_HINT}</p>
        </ConfirmDialog>
      )}
    </>
  );
}
