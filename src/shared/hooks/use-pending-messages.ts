import { useState } from 'react';
import type { MessageAttachment } from '../types/attachment.types';
import type { PendingMessage } from '../types/common.types';

/**
 * Shows a message the moment the user sends it: sending, then sent with the server's id, or failed
 * with Retry. It goes away once the list from the server has it (`shownIds`).
 * `send` answers the new message's id, or null when it failed.
 */
export function usePendingMessages<A>(
  send: (args: A) => Promise<string | null>,
  shownIds: readonly string[],
) {
  const [items, setItems] = useState<PendingMessage<A>[]>([]);
  const isShown = ({ sentId }: PendingMessage<A>) => sentId !== null && shownIds.includes(sentId);

  const run = (id: string, args: A) => {
    void send(args).then((sentId) =>
      setItems((list) =>
        list.map((item) =>
          item.id === id ? { ...item, sentId, status: sentId ? 'sent' : 'failed' } : item,
        ),
      ),
    );
  };
  const add = (args: A, attachments: MessageAttachment[]) => {
    const id = crypto.randomUUID();
    const item: PendingMessage<A> = {
      id,
      args,
      attachments,
      at: new Date().toISOString(),
      status: 'sending',
      sentId: null,
    };
    setItems((list) => [...list.filter((old) => !isShown(old)), item]);
    run(id, args);
  };
  const retry = (id: string) => {
    const item = items.find((old) => old.id === id);
    if (!item) return;
    setItems((list) => list.map((old) => (old.id === id ? { ...old, status: 'sending' } : old)));
    run(id, item.args);
  };
  return { pending: items.filter((item) => !isShown(item)), add, retry };
}
