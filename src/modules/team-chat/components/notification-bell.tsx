import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { useGetNotificationsQuery } from '../team-chat.api';
import { CHAT_TEXT } from '../team-chat.constants';
import { NotificationList } from './notification-list';

/** The bell of the header: the unread count, and the list in a dropdown. */
export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data } = useGetNotificationsQuery('all');

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !ref.current?.contains(target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [isOpen]);

  return (
    <div ref={ref} className="relative">
      <IconButton
        icon={Bell}
        label={CHAT_TEXT.NOTIFICATIONS}
        count={data?.unread ?? 0}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      />
      {isOpen && (
        <div className="border-line absolute right-0 z-40 mt-2 flex max-h-[70vh] w-[min(360px,calc(100vw-24px))] flex-col rounded-xl border bg-white p-3 shadow-xl">
          <NotificationList onNavigate={() => setIsOpen(false)} />
        </div>
      )}
    </div>
  );
}
