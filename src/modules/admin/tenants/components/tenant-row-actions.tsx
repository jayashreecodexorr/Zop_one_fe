import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ACTION_ICONS, ACTIONS_OF } from '../tenants.constants';
import type { TenantRowProps } from '../tenants.types';

/** The actions at the end of a row: icons, and the one that changes with the status as a button. */
export function TenantRowActions({ tenant, isOpening, onAction }: TenantRowProps) {
  const { name, status } = tenant;

  return (
    <span className="flex items-center justify-end gap-0.5">
      {ACTIONS_OF[status].map((action) => {
        const icon = ACTION_ICONS[action];
        const label = `${action}: ${name}`;
        const handleClick = () => onAction(tenant, action);
        return icon ? (
          <IconButton
            key={action}
            icon={icon}
            iconSize={16}
            label={label}
            title={action}
            className={action === 'Delete' ? 'text-danger!' : undefined}
            disabled={isOpening && action === 'View in CRM'}
            onClick={handleClick}
          />
        ) : (
          // One width, so the icons of every row stay in line
          <Button
            key={action}
            variant="outline"
            size="sm"
            aria-label={label}
            className="mx-1 w-28"
            onClick={handleClick}
          >
            {action}
          </Button>
        );
      })}
    </span>
  );
}
