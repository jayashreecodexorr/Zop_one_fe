import { CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/shared/components/ui/badge';
import { leadPath, ROUTES } from '@/shared/constants/routes.constants';
import { formatTime } from '@/shared/utils/format-date';
import { HOME_TEXT } from '../home.constants';
import type { ScheduleCardProps } from '../home.types';
import { HomeCard } from './home-card';

export function ScheduleCard({ schedule }: ScheduleCardProps) {
  return (
    <HomeCard
      title={`${HOME_TEXT.SCHEDULE}${schedule ? ` (${schedule.length})` : ''}`}
      icon={CalendarDays}
      action={
        <Link href={ROUTES.APPOINTMENTS} className="text-primary text-xs font-semibold">
          {HOME_TEXT.VIEW_CALENDAR}
        </Link>
      }
      isLoading={!schedule}
      isEmpty={schedule?.length === 0}
      emptyText={HOME_TEXT.NO_SCHEDULE}
      rows={5}
    >
      <ul className="divide-line flex flex-col divide-y">
        {schedule?.map(
          ({
            id,
            lead_id: leadId,
            starts_at: startsAt,
            customer,
            purpose,
            vehicle,
            is_confirmed: isConfirmed,
          }) => (
            <li key={id}>
              <Link
                href={leadPath(leadId)}
                className="flex items-center gap-3 py-2 hover:bg-slate-50"
              >
                <span className="text-primary w-16 shrink-0 text-xs font-semibold">
                  {formatTime(startsAt)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{customer}</span>
                  <span className="text-muted block truncate text-xs">{`${purpose} · ${vehicle}`}</span>
                </span>
                <Badge tone={isConfirmed ? 'success' : 'warning'}>
                  {isConfirmed ? HOME_TEXT.CONFIRMED : HOME_TEXT.NOT_CONFIRMED}
                </Badge>
              </Link>
            </li>
          ),
        )}
      </ul>
    </HomeCard>
  );
}
