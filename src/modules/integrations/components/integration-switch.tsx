'use client';

import { Switch } from '@/shared/components/ui/switch';
import { notify } from '@/shared/utils/notify';
import { useUpdateIntegrationMutation } from '../integrations.api';
import { INTEGRATIONS, INTEGRATIONS_TEXT } from '../integrations.constants';
import type { IntegrationSwitchProps } from '../integrations.types';

/** Lets the data of a connected provider in, or stops it. */
export function IntegrationSwitch({ integration, hasLabel = false }: IntegrationSwitchProps) {
  const { key, is_enabled: isEnabled } = integration;
  const { name } = INTEGRATIONS[key];
  const [update, { isLoading }] = useUpdateIntegrationMutation();

  const toggle = async (isOn: boolean) => {
    const { error } = await update({ key, is_enabled: isOn });
    if (!error)
      notify.success(
        `${name} ${isOn ? INTEGRATIONS_TEXT.TURNED_ON : INTEGRATIONS_TEXT.TURNED_OFF}`,
      );
  };

  return (
    <span className="flex items-center gap-2 text-xs font-medium">
      {hasLabel && (isEnabled ? INTEGRATIONS_TEXT.ON : INTEGRATIONS_TEXT.OFF)}
      <Switch
        label={`${INTEGRATIONS_TEXT.TURN_ON} ${name}`}
        isOn={isEnabled}
        isDisabled={isLoading}
        onChange={(isOn) => void toggle(isOn)}
      />
    </span>
  );
}
