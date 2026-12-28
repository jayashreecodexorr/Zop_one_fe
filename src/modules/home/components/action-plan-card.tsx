import { ListTodo, Play } from 'lucide-react';
import { ButtonLink } from '@/shared/components/ui/button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { ACTION_PLAN, HOME_TEXT } from '../home.constants';
import type { ActionPlanCardProps } from '../home.types';
import { HomeCard } from './home-card';
import { LeadCountList } from './lead-count-list';

export function ActionPlanCard({ plan }: ActionPlanCardProps) {
  return (
    <HomeCard title={HOME_TEXT.ACTION_PLAN} icon={ListTodo} isLoading={!plan} rows={5}>
      {plan && (
        <>
          <LeadCountList items={ACTION_PLAN} counts={plan} />
          <ButtonLink href={ROUTES.BDC_QUEUE} className="mt-3 w-full">
            <Play size={15} />
            {`${HOME_TEXT.WORK_QUEUE} (${plan.queue})`}
          </ButtonLink>
        </>
      )}
    </HomeCard>
  );
}
