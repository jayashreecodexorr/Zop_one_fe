import { Trophy } from 'lucide-react';
import { ProgressBar } from '@/shared/components/ui/progress-bar';
import { Avatar } from '@/shared/components/ui/avatar';
import { cn } from '@/shared/utils/cn';
import { HOME_TEXT } from '../home.constants';
import type { LeaderboardCardProps } from '../home.types';
import { HomeCard } from './home-card';

const HEADS = [
  HOME_TEXT.SALESPERSON,
  HOME_TEXT.OPEN_LEADS,
  HOME_TEXT.APPTS_TODAY,
  HOME_TEXT.SOLD_TARGET,
  HOME_TEXT.OVERDUE,
  HOME_TEXT.FIRST_RESPONSE,
];

export function LeaderboardCard({ rows }: LeaderboardCardProps) {
  return (
    <HomeCard
      title={HOME_TEXT.LEADERBOARD}
      icon={Trophy}
      isLoading={!rows}
      isEmpty={rows?.length === 0}
      emptyText={HOME_TEXT.NO_TEAM}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-xl text-left">
          <thead className="text-muted text-xs">
            <tr>
              {HEADS.map((head, index) => (
                <th key={head} className={cn('pb-2 font-medium', index > 0 && 'text-center')}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {rows?.map((row) => (
              <tr key={row.user_id}>
                <td className="py-2">
                  <span className="flex items-center gap-2 font-medium">
                    <Avatar name={row.name} size="sm" />
                    {row.name}
                  </span>
                </td>
                <td className="text-center">{row.open_leads}</td>
                <td className="text-center">{row.appointments_today}</td>
                <td className="w-36 px-2">
                  <span className="mb-1 block text-center text-xs font-semibold">
                    {`${row.sold}/${row.target}`}
                  </span>
                  <ProgressBar value={row.sold} max={row.target} />
                </td>
                <td className={cn('text-center', row.overdue > 0 && 'text-danger font-semibold')}>
                  {row.overdue}
                </td>
                <td className="text-center">{`${row.first_response_minutes} ${HOME_TEXT.MIN}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </HomeCard>
  );
}
