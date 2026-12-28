import { ActionMenu } from '@/shared/components/ui/action-menu';
import { IconButton } from '@/shared/components/ui/icon-button';
import { MEMBER_ACTION_ICONS, SETTINGS_TEXT } from '../settings.constants';
import type { DirectAction, MemberAction, MemberActionsMenuProps } from '../settings.types';

const isDirect = (action: MemberAction): action is DirectAction => action in MEMBER_ACTION_ICONS;

/** Edit and Message as icons; everything else in the ⋯ menu. */
export function MemberActionsMenu({ member, actions, onAction }: MemberActionsMenuProps) {
  const menu = actions.filter((action) => !isDirect(action));
  return (
    <span role="group" aria-label={SETTINGS_TEXT.ACTIONS} className="flex items-center gap-0.5">
      {actions.filter(isDirect).map((action) => (
        <IconButton
          key={action}
          icon={MEMBER_ACTION_ICONS[action]}
          iconSize={15}
          label={`${action} ${member.name}`}
          title={action}
          onClick={() => onAction(action)}
          className="size-8"
        />
      ))}
      {menu.length > 0 && (
        <ActionMenu
          label={`${SETTINGS_TEXT.MORE} ${member.name}`}
          actions={menu}
          onSelect={onAction}
        />
      )}
    </span>
  );
}
