'use client';

import { CarFront } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Badge } from '@/shared/components/ui/badge';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { Switch } from '@/shared/components/ui/switch';
import { notify } from '@/shared/utils/notify';
import { useSetPartnerApiMutation } from '../partner-api.api';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { IntegrationHeaderProps } from '../partner-api.types';

/** Logo, state and the switch; turning it off asks first, because ZOP then gets 403. */
export function IntegrationHeader({ isEnabled, isConnected }: IntegrationHeaderProps) {
  const canManage = useCan('integrations.manage');
  const [isAsking, setIsAsking] = useState(false);
  const [setZop, { isLoading, error }] = useSetPartnerApiMutation();

  const turn = async (isOn: boolean) => {
    const { data } = await setZop({ is_enabled: isOn });
    if (!data) return;
    notify.success(isOn ? PARTNER_TEXT.TURNED_ON : PARTNER_TEXT.TURNED_OFF);
    setIsAsking(false);
  };

  const badge = () => {
    if (!isEnabled) return <Badge tone="neutral">{PARTNER_TEXT.OFF}</Badge>;
    if (!isConnected) return <Badge tone="warning">{PARTNER_TEXT.NO_KEY}</Badge>;
    return <Badge tone="success">{PARTNER_TEXT.CONNECTED}</Badge>;
  };

  return (
    <header className="flex flex-wrap items-center gap-3">
      <span className="bg-ink flex size-11 shrink-0 items-center justify-center rounded-xl text-white">
        <CarFront size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="text-heading font-bold">{PARTNER_TEXT.NAME}</span>
          {badge()}
        </span>
        <span className="text-muted block text-xs">{PARTNER_TEXT.SUBTITLE}</span>
      </span>
      <span className="flex items-center gap-2 text-xs font-medium">
        {PARTNER_TEXT.TOGGLE}
        <Switch
          label={PARTNER_TEXT.TOGGLE}
          isOn={isEnabled}
          isDisabled={!canManage || isLoading}
          onChange={(isOn) => (isOn ? void turn(true) : setIsAsking(true))}
        />
      </span>
      {isAsking && (
        <ConfirmDialog
          title={PARTNER_TEXT.TURN_OFF_TITLE}
          confirmLabel={PARTNER_TEXT.TURN_OFF}
          isDanger
          isLoading={isLoading}
          error={error?.message}
          onConfirm={() => void turn(false)}
          onClose={() => setIsAsking(false)}
        >
          {PARTNER_TEXT.TURN_OFF_TEXT}
        </ConfirmDialog>
      )}
    </header>
  );
}
