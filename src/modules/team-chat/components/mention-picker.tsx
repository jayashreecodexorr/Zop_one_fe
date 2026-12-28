import { Avatar } from '@/shared/components/ui/avatar';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetChatPeopleQuery } from '../team-chat.api';
import { CHAT_TEXT } from '../team-chat.constants';
import type { MentionPickerProps } from '../team-chat.types';

/** People of the team to mention; the first name goes into the message. */
export function MentionPicker({ onPick }: MentionPickerProps) {
  const { data: people } = useGetChatPeopleQuery();
  return (
    <div
      role="menu"
      aria-label={CHAT_TEXT.MENTION}
      className="border-line flex max-h-64 w-60 flex-col overflow-y-auto rounded-md border bg-white p-1"
    >
      {!people && <Skeleton className="m-1 h-16" />}
      {people?.map(({ user, is_online: isOnline }) => (
        <button
          key={user.id}
          type="button"
          role="menuitem"
          onClick={() => onPick(user.name.split(' ')[0] ?? user.name)}
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-slate-50"
        >
          <Avatar name={user.name} size="xs" />
          <span className="flex-1">{user.name}</span>
          {isOnline && <span className="bg-success size-2 rounded-full" />}
        </button>
      ))}
    </div>
  );
}
