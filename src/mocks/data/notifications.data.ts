import type { AppNotification } from '@/modules/team-chat';
import { leadPath, ROUTES } from '@/shared/constants/routes.constants';
import { dayFromToday } from '../mock-utils';
import { leadIdOf } from './team-chat.data';

const today = (time: string) => dayFromToday(0, time);

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notification-1',
    kind: 'mention',
    title: 'Laura mentioned you in #brampton-sales',
    body: 'Can you cover my 3:00 finance meeting if James Kaur runs late?',
    at: today('09:10'),
    is_read: false,
    href: ROUTES.TEAM_CHAT,
  },
  {
    id: 'notification-2',
    kind: 'lead_assigned',
    title: 'New lead assigned: Anthony Russo',
    body: '2024 Hyundai Tucson · Website',
    at: today('09:02'),
    is_read: false,
    href: leadPath(leadIdOf('Anthony Russo')),
  },
  {
    id: 'notification-3',
    kind: 'sms_reply',
    title: 'SMS reply from Barbara Jones',
    body: '"Yes, Saturday morning works for the test drive!"',
    at: today('08:51'),
    is_read: false,
    href: leadPath(leadIdOf('Barbara Jones')),
  },
  {
    id: 'notification-4',
    kind: 'deal_created',
    title: 'ZOP deal D-10482 created',
    body: 'Raj Singh · 2023 Jeep Wrangler · Deposit pending $1,000',
    at: dayFromToday(-1, '17:20'),
    is_read: true,
    href: `${ROUTES.DEALS}?stage=deposit`,
  },
  {
    id: 'notification-5',
    kind: 'appointment_confirmed',
    title: 'Daniel Thomas confirmed',
    body: 'Test Drive today at 11:00 AM · 2024 Hyundai Tucson',
    at: dayFromToday(-1, '16:05'),
    is_read: true,
    href: ROUTES.APPOINTMENTS,
  },
];
