import { CalendarCheck, PackageCheck, Store, Target, Trophy, UserX } from 'lucide-react';
import { Page } from '@/shared/components/ui/page';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetTeamHomeQuery } from '../home.api';
import { STAGES } from '@/modules/opportunities';
import { DEAL_STAGES, HOME_TEXT } from '../home.constants';
import type { HomeViewProps, KpiTile, TeamKpis } from '../home.types';
import { AttentionCard } from './attention-card';
import { KpiGrid } from './kpi-grid';
import { LeaderboardCard } from './leaderboard-card';
import { PipelineCard } from './pipeline-card';
import { UnassignedCard } from './unassigned-card';

const percent = (value: number, max: number): number => (max ? Math.round((value / max) * 100) : 0);

const tilesOf = (kpis: TeamKpis): KpiTile[] => [
  {
    label: HOME_TEXT.TEAM_SOLD,
    value: `${kpis.sold}/${kpis.sold_target}`,
    hint: `${percent(kpis.sold, kpis.sold_target)}% ${HOME_TEXT.OF_TARGET}`,
    icon: Trophy,
    tone: 'primary',
    progress: { value: kpis.sold, max: kpis.sold_target },
  },
  {
    label: HOME_TEXT.OPEN_OPPORTUNITIES,
    value: kpis.open_opportunities,
    hint: HOME_TEXT.IN_PIPELINE,
    icon: Target,
    tone: 'info',
  },
  {
    label: HOME_TEXT.UNASSIGNED,
    value: kpis.unassigned_leads,
    hint: HOME_TEXT.NEED_OWNER,
    icon: UserX,
    tone: 'danger',
  },
  {
    label: HOME_TEXT.APPOINTMENTS,
    value: kpis.appointments_today,
    hint: HOME_TEXT.TODAY,
    icon: CalendarCheck,
    tone: 'success',
  },
  {
    label: HOME_TEXT.IN_SHOWROOM,
    value: kpis.in_showroom,
    hint: HOME_TEXT.RIGHT_NOW,
    icon: Store,
    tone: 'warning',
  },
  {
    label: HOME_TEXT.PENDING_DELIVERY,
    value: kpis.pending_delivery,
    hint: HOME_TEXT.SOLD_NOT_DELIVERED,
    icon: PackageCheck,
    tone: 'neutral',
  },
];

/** Home of a manager or owner: the whole team of the chosen locations. */
export function TeamHome({ firstName }: HomeViewProps) {
  const { data } = useGetTeamHomeQuery();

  return (
    <Page title={`${HOME_TEXT.GREETING} ${firstName}`} subtitle={HOME_TEXT.TEAM_SUBTITLE}>
      <KpiGrid tiles={data && tilesOf(data.kpis)} />
      <div className="grid gap-2 xl:grid-cols-[2fr_1fr]">
        <LeaderboardCard rows={data?.leaderboard} />
        <AttentionCard attention={data?.attention} />
      </div>
      <div className="grid gap-2 xl:grid-cols-[1fr_2fr]">
        <UnassignedCard leads={data?.unassigned} />
        <div className="flex flex-col gap-2">
          <PipelineCard
            title={HOME_TEXT.TEAM_OPPORTUNITIES}
            href={ROUTES.OPPORTUNITIES_ALL}
            stages={data?.opportunity_pipeline.map(({ stage, count }) => ({
              label: STAGES[stage].label,
              count,
            }))}
          />
          <PipelineCard
            title={HOME_TEXT.TEAM_DEALS}
            href={ROUTES.DEALS}
            stages={data?.deal_pipeline.map(({ stage, count }) => ({
              label: DEAL_STAGES[stage],
              count,
            }))}
          />
        </div>
      </div>
    </Page>
  );
}
