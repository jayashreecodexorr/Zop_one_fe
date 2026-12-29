import type { PageInfo } from '@/shared/types/pagination.types';
import type { LucideIcon } from 'lucide-react';
import type { SelectOption, Tone } from '@/shared/types/common.types';
import type { LeadListItem, LeadStats, LeadTab } from '../../leads.types';

type LeadStatKey = Exclude<keyof LeadStats, 'owners'>;

export interface LeadTabConfig extends SelectOption<LeadTab> {
  statKey: LeadStatKey;
}

export interface LeadStatConfig {
  key: LeadStatKey;
  label: string;
  icon: LucideIcon;
  tone: Tone;
}

export interface LeadFiltersBarProps {
  owners: LeadStats['owners'];
}

export interface LeadTableProps {
  leads: LeadListItem[];
}

export interface LeadRowProps {
  lead: LeadListItem;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

export interface LeadItemProps {
  lead: LeadListItem;
}

export interface LeadPaginationProps {
  list: PageInfo;
  isFetching: boolean;
}

/** Skeleton of the lead list: cards on a phone or in grid view, else table rows. */
export interface LeadListSkeletonProps {
  isGrid: boolean;
}
