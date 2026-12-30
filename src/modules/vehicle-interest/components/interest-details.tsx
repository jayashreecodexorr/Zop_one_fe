import { PencilLine, Target } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { Select, SelectBox } from '@/shared/components/ui/select';
import { dayOrDash, textOrDash } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useUpdateVehicleInterestMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { InterestStatus, UpdateInterestDto } from '../vehicle-interest.types';
import { InterestDialog } from './interest-dialog';
import { PanelSection } from './panel-section';
import { PreferredVehicles } from './preferred-vehicles';
import { TestDriveBlock } from './test-drive-block';
import type { InterestSectionProps } from './vehicle-interest-props.types';
import { VehicleLinks } from './vehicle-links';

/** A dropdown that lines up with the plain values next to it. */
const IN_GRID = 'align-top [&>button]:h-5 [&>button]:pl-0 [&>button]:text-value';

/** The customer's interest in this vehicle, the test drive and links to its records. */
export function InterestDetails({ vehicle }: InterestSectionProps) {
  const [dialog, setDialog] = useState<InterestStatus | 'edit'>();
  const [update] = useUpdateVehicleInterestMutation();

  const { optionsOf } = useLeadOptions();
  const levels = optionsOf('interest_level', vehicle.interest_level);

  const save = (body: UpdateInterestDto) =>
    void update({ id: vehicle.id, body }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(VEHICLE_INTEREST_TEXT.SAVED),
    );

  const changeStatus = (next: InterestStatus) => {
    // Not interested needs its reason, asked in the dialog
    if (next === 'not_interested') setDialog(next);
    else save({ status: next });
  };

  return (
    <>
      <PanelSection
        icon={Target}
        title={VEHICLE_INTEREST_TEXT.INTEREST_TITLE}
        isIndented
        action={
          <Button
            variant="outline"
            size="sm"
            className="h-7! border-transparent"
            onClick={() => setDialog('edit')}
          >
            <PencilLine size={14} />
            {VEHICLE_INTEREST_TEXT.EDIT}
          </Button>
        }
      >
        <DetailGrid
          columns={4}
          items={[
            {
              label: VEHICLE_INTEREST_TEXT.STATUS,
              value: (
                <Select
                  label={VEHICLE_INTEREST_TEXT.STATUS}
                  options={optionsOf('vehicle_status', vehicle.status)}
                  value={vehicle.status}
                  onChange={changeStatus}
                  className={IN_GRID}
                  isPlain
                />
              ),
            },
            {
              label: VEHICLE_INTEREST_TEXT.LEVEL,
              value: (
                <SelectBox
                  label={VEHICLE_INTEREST_TEXT.LEVEL}
                  options={levels}
                  value={vehicle.interest_level ?? ''}
                  placeholder={VEHICLE_INTEREST_TEXT.NOT_ASSESSED}
                  onChange={(next) =>
                    save({
                      interest_level: levels.find(({ value }) => value === next)?.value ?? null,
                    })
                  }
                  className={IN_GRID}
                  isPlain
                />
              ),
            },
            { label: VEHICLE_INTEREST_TEXT.ADDED_ON, value: dayOrDash(vehicle.added_at) },
            { label: VEHICLE_INTEREST_TEXT.ADDED_BY, value: vehicle.added_by },
          ]}
        />
        {vehicle.status === 'not_interested' && (
          <div>
            <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.END_REASON}</p>
            <p className="mt-0.5 text-sm">{textOrDash(vehicle.end_reason)}</p>
          </div>
        )}
      </PanelSection>
      <TestDriveBlock vehicle={vehicle} />
      <PreferredVehicles leadId={vehicle.lead_id} />
      <VehicleLinks vehicle={vehicle} />
      {dialog && (
        <InterestDialog
          vehicle={vehicle}
          {...(dialog !== 'edit' && { status: dialog })}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  );
}
