import { IconButton } from '@/shared/components/ui/icon-button';
import { ACTION_ICONS, ACTIONS_OF, TENANTS_TEXT } from '../tenants.constants';
import type { TenantRowProps } from '../tenants.types';

/** The icons at the end of a row. An active dealership must be deactivated before it is deleted. */
export function TenantRowActions({ tenant, isOpening, onAction }: TenantRowProps) {
  const { name, status } = tenant;

  return (
    <span className="flex justify-end gap-0.5">
      {ACTIONS_OF[status].map((action) => {
        const isLocked = action === 'Delete' && status === 'ACTIVE';
        return (
          <IconButton
            key={action}
            icon={ACTION_ICONS[action]}
            iconSize={16}
            label={`${action}: ${name}`}
            title={isLocked ? TENANTS_TEXT.DELETE_LOCKED : action}
            disabled={isLocked || (isOpening && action === 'View in CRM')}
            onClick={() => onAction(tenant, action)}
          />
        );
      })}
    </span>
  );
}
