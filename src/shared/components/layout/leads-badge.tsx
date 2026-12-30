import { useGetLeadStatsQuery } from '@/modules/leads';
import type { LeadsBadgeProps } from './layout.types';
import { NavBadge } from './nav-badge';

/** All leads the user can see, as on the Leads page; nothing shows while it loads or without leads. */
export function LeadsBadge({ isActive }: LeadsBadgeProps) {
  const { data } = useGetLeadStatsQuery();
  return data?.total ? <NavBadge count={data.total} isActive={isActive} /> : null;
}
