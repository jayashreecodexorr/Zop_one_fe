import { CalendarCheck, CarFront, Landmark, PackageCheck, Target, Trophy } from 'lucide-react';
import { Page } from '@/shared/components/ui/page';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetSalesHomeQuery } from '../home.api';
import { STAGES } from '@/modules/opportunities';
import { DEAL_STAGES, HOME_TEXT } from '../home.constants';
import type { HomeViewProps, KpiTile, SalesKpis } from '../home.types';
import { ActionPlanCard } from './action-plan-card';
import { KpiGrid } from './kpi-grid';
import { PipelineCard } from './pipeline-card';
import { PriorityCard } from './priority-card';
import { ScheduleCard } from './schedule-card';

const percent = (value: number, max: number): number => (max ? Math.round((value / max) * 100) : 0);

const tilesOf = (kpis: SalesKpis): KpiTile[] => [
  {
    label: HOME_TEXT.SOLD_MTD,
    value: `${kpis.sold}/${kpis.sold_target}`,
    hint: `${percent(kpis.sold, kpis.sold_target)}% ${HOME_TEXT.OF_TARGET}`,
    icon: Trophy,
    tone: 'primary',
    progress: { value: kpis.sold, max: kpis.sold_target },
  },
  {
    label: HOME_TEXT.OPPORTUNITIES,
    value: kpis.opportunities,
    hint: `${kpis.opportunities_change >= 0 ? '↑' : '↓'}${Math.abs(kpis.opportunities_change)}% ${HOME_TEXT.VS_LAST_WEEK}`,
    icon: Target,
    tone: 'info',
  },
  {
    label: HOME_TEXT.APPOINTMENTS,
    value: kpis.appointments_today,
    hint: HOME_TEXT.TODAY,
    icon: CalendarCheck,
    tone: 'success',
  },
  {
    label: HOME_TEXT.TEST_DRIVES,
    value: kpis.test_drives_today,
    hint: HOME_TEXT.TODAY,
    icon: CarFront,
    tone: 'warning',
  },
  {
    label: HOME_TEXT.IN_FINANCE,
    value: kpis.in_finance,
    hint: HOME_TEXT.ACTIVE_DEALS,
    icon: Landmark,
    tone: 'neutral',
  },
  {
    label: HOME_TEXT.PENDING_DELIVERY,
    value: kpis.pending_delivery,
    hint: HOME_TEXT.SOLD_NOT_DELIVERED,
    icon: PackageCheck,
    tone: 'danger',
  },
];

/** Home of a salesperson: the user's own numbers and work for today. */
export function SalesHome({ firstName }: HomeViewProps) {
  const { data } = useGetSalesHomeQuery();

  return (
    <Page title={`${HOME_TEXT.GREETING} ${firstName}`} subtitle={HOME_TEXT.SALES_SUBTITLE}>
      <KpiGrid tiles={data && tilesOf(data.kpis)} />
      <div className="grid gap-2 xl:grid-cols-3">
        <ActionPlanCard plan={data?.action_plan} />
        <ScheduleCard schedule={data?.schedule} />
        <PriorityCard priorities={data?.priorities} />
      </div>
      <div className="grid gap-2 xl:grid-cols-2">
        <PipelineCard
          title={HOME_TEXT.OPPORTUNITY_PIPELINE}
          href={ROUTES.OPPORTUNITIES}
          stages={data?.opportunity_pipeline.map(({ stage, count }) => ({
            label: STAGES[stage].label,
            count,
          }))}
        />
        <PipelineCard
          title={HOME_TEXT.DEAL_PIPELINE}
          href={ROUTES.DEALS}
          stages={data?.deal_pipeline.map(({ stage, count }) => ({
            label: DEAL_STAGES[stage],
            count,
          }))}
        />
      </div>
    </Page>
  );
}
