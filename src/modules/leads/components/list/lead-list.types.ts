import type { PageInfo } from '@/shared/types/pagination.types';
import type { LucideIcon } from 'lucide-react';
import type { SelectOption, Tone } from '@/shared/types/common.types';
import type { LeadListItem, LeadStats, LeadTab } from '../../leads.types';

type LeadStatKey = Exclude<keyof LeadStats, 'owners' | 'follow_up'>;

export interface LeadTabConfig extends SelectOption<LeadTab> {
  statKey: LeadStatKey;
}

export interface LeadStatConfig {
  key: LeadStatKey;
  label: string;
  icon: LucideIcon;
  tone: Tone;
}

export interface LeadStatsProps {
  /** Undefined while they load. */
  stats: LeadStats | undefined;
}

export interface LeadTableProps {
  /** Undefined while they load. */
  leads: LeadListItem[] | undefined;
}

export interface LeadItemProps {
  lead: LeadListItem;
}

export interface LeadPaginationProps {
  list: PageInfo;
  isFetching: boolean;
}
