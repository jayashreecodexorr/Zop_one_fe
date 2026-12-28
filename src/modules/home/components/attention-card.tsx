import { TriangleAlert } from 'lucide-react';
import { ATTENTION, HOME_TEXT } from '../home.constants';
import type { AttentionCardProps } from '../home.types';
import { HomeCard } from './home-card';
import { LeadCountList } from './lead-count-list';

export function AttentionCard({ attention }: AttentionCardProps) {
  return (
    <HomeCard title={HOME_TEXT.NEEDS_ATTENTION} icon={TriangleAlert} isLoading={!attention}>
      {attention && <LeadCountList items={ATTENTION} counts={attention} />}
    </HomeCard>
  );
}
