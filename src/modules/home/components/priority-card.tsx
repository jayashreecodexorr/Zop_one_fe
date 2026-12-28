import { Flame } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/shared/components/ui/badge';
import { ButtonLink } from '@/shared/components/ui/button';
import { leadPath, quotePath } from '@/shared/constants/routes.constants';
import { HOME_TEXT, PRIORITY_ACTIONS, PRIORITY_SIGNALS } from '../home.constants';
import type { PriorityCardProps, PriorityOpportunity } from '../home.types';
import { HomeCard } from './home-card';

/** A call dials at once, a quote opens the quote; every other action is taken on the lead. */
const actionHref = ({ action, phone, lead_id: leadId }: PriorityOpportunity): string => {
  if (action === 'call') return `tel:${phone.replace(/[^\d+]/g, '')}`;
  return action === 'send_quote' ? quotePath(leadId) : leadPath(leadId);
};

export function PriorityCard({ priorities }: PriorityCardProps) {
  return (
    <HomeCard
      title={HOME_TEXT.PRIORITIES}
      icon={Flame}
      isLoading={!priorities}
      isEmpty={priorities?.length === 0}
      emptyText={HOME_TEXT.NO_PRIORITIES}
    >
      <ul className="divide-line flex flex-col divide-y">
        {priorities?.map((item) => {
          const signal = PRIORITY_SIGNALS[item.signal];
          return (
            <li key={item.lead_id} className="flex items-center gap-3 py-2">
              <Link href={leadPath(item.lead_id)} className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.name}</span>
                <span className="text-muted block truncate text-xs">{item.vehicle}</span>
                <span className="mt-1 block">
                  <Badge tone={signal.tone}>{signal.label}</Badge>
                </span>
              </Link>
              <ButtonLink href={actionHref(item)} variant="outline" size="sm">
                {PRIORITY_ACTIONS[item.action]}
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    </HomeCard>
  );
}
