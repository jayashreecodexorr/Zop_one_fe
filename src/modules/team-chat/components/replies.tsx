import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetRepliesQuery } from '../team-chat.api';
import type { RepliesProps } from '../team-chat.types';
import { MessageItem } from './message-item';

/** The answers of a message, under it. */
export function Replies({ messageId }: RepliesProps) {
  const { data: replies } = useGetRepliesQuery(messageId);
  return (
    <ul className="border-line mt-2 flex flex-col gap-3 border-l-2 pl-3">
      {!replies && <Skeleton className="h-10" />}
      {replies?.map((reply) => (
        <MessageItem key={reply.id} message={reply} isReply />
      ))}
    </ul>
  );
}
