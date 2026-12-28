import { CircleCheck, Plus, SteeringWheel } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { formatDay, formatTime } from '@/shared/utils/format-date';
import { TEST_DRIVE_STATUSES, VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import { PanelSection } from './panel-section';
import { TestDriveDialog } from './test-drive-dialog';
import type { InterestSectionProps } from './vehicle-interest-props.types';

/** The latest test drive and what the customer said. */
export function TestDriveBlock({ vehicle }: InterestSectionProps) {
  const [isScheduling, setIsScheduling] = useState(false);
  const [drive] = vehicle.test_drives;
  const driveAt = drive && (drive.completed_at ?? drive.started_at ?? drive.scheduled_at);
  // What was said after the drive, or else the note on the interest
  const feedback =
    vehicle.test_drives.find(({ status }) => status === 'completed')?.feedback ?? vehicle.feedback;

  return (
    <>
      <PanelSection
        icon={SteeringWheel}
        title={VEHICLE_INTEREST_TEXT.TEST_DRIVE}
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
        <div className="grid gap-x-4 gap-y-1 @lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {drive ? (
            <p className="truncate text-[13px] font-medium">
              {driveAt && `${formatDay(driveAt)} · ${formatTime(driveAt)} · `}
              {drive.employee_name}
            </p>
          ) : (
            <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.NO_TEST_DRIVE}</p>
          )}
          {feedback && (
            <div className="min-w-0">
              <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.FEEDBACK}</p>
              <p className="text-[13px]">{feedback}</p>
            </div>
          )}
        </div>
      </PanelSection>
      {isScheduling && <TestDriveDialog vehicle={vehicle} onClose={() => setIsScheduling(false)} />}
    </>
  );
}
