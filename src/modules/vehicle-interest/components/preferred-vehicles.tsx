import { Plus, SearchCheck } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Button } from '@/shared/components/ui/button';
import { notify } from '@/shared/utils/notify';
import {
  useDeleteVehiclePreferenceMutation,
  useGetVehiclePreferencesQuery,
} from '../vehicle-interest.api';
import { PREFERENCE_ACTIONS, VEHICLE_INTEREST_TEXT as TEXT } from '../vehicle-interest.constants';
import type { VehiclePreference } from '../vehicle-interest.types';
import { PanelSection } from './panel-section';
import { PreferenceDialog } from './preference-dialog';
import type { PreferenceAction, VehiclesTabProps } from './vehicle-interest-props.types';

/** What the customer looks for, before or besides the vehicles of the inventory. */
export function PreferredVehicles({ leadId }: VehiclesTabProps) {
  const { data: preferences = [] } = useGetVehiclePreferencesQuery(leadId);
  const [remove] = useDeleteVehiclePreferenceMutation();
  const [dialog, setDialog] = useState<VehiclePreference | 'new'>();
  const { labelOf } = useLeadOptions();

  const nameOf = (item: VehiclePreference) =>
    [
      item.model_year,
      item.make_id && labelOf('vehicle_make', item.make_id),
      item.model_id && labelOf('vehicle_model', item.model_id),
      item.body_style && labelOf('body_style', item.body_style),
    ]
      .filter(Boolean)
      .join(' ');

  const handle = (action: PreferenceAction, item: VehiclePreference) => {
    if (action === 'Edit') {
      setDialog(item);
      return;
    }
    void remove(item.id).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(TEXT.PREFERRED_REMOVED),
    );
  };

  return (
    <PanelSection
      icon={SearchCheck}
      title={TEXT.PREFERRED}
      isIndented
      action={
        <Button variant="outline" size="sm" className="h-7!" onClick={() => setDialog('new')}>
          <Plus size={14} />
          {TEXT.PREFERRED_ADD}
        </Button>
      }
    >
      {preferences.length === 0 ? (
        <p className="text-muted text-xs">{TEXT.PREFERRED_NONE}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {preferences.map((item) => (
            <li key={item.id} className="flex items-center gap-1">
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{nameOf(item)}</span>
              <ActionMenu
                label={TEXT.PREFERRED_MENU}
                actions={PREFERENCE_ACTIONS}
                onSelect={(action) => handle(action, item)}
              />
            </li>
          ))}
        </ul>
      )}
      {dialog && (
        <PreferenceDialog
          leadId={leadId}
          preference={dialog === 'new' ? undefined : dialog}
          onClose={() => setDialog(undefined)}
        />
      )}
    </PanelSection>
  );
}
