import { leadDotOf } from '@/shared/constants/status-colors.constants';
import type { SelectOption } from '@/shared/types/common.types';
import { useGetLeadStatusesQuery } from '../leads.api';
import type { LeadStatus, LeadStatusItem } from '../leads.types';

const NO_STATUSES: readonly LeadStatusItem[] = [];

const optionOf = ({
  code,
  label,
}: Pick<LeadStatusItem, 'code' | 'label'>): SelectOption<LeadStatus> => ({
  value: code,
  label,
  dot: leadDotOf(code),
});

/** "in_finance" reads as "in finance" until the names are loaded, or if they cannot be. */
const plainName = (code: LeadStatus): string => code.replaceAll('_', ' ');

/** The names and choices of the lead statuses, from the backend. */
export function useLeadStatuses() {
  const { data: statuses = NO_STATUSES } = useGetLeadStatusesQuery();

  return {
    labelOf: (code: LeadStatus): string =>
      statuses.find((status) => status.code === code)?.label ?? plainName(code),
    /** For filters: open and closed. */
    filterOptions: statuses.map(optionOf),
    /** For an open lead: what it can move to; closing it has its own dialogs. */
    openOptionsOf: (current: LeadStatus): SelectOption<LeadStatus>[] => {
      const options = statuses
        .filter(({ code, is_open: isOpen }) => isOpen || code === current)
        .map(optionOf);
      return options.length > 0
        ? options
        : [optionOf({ code: current, label: plainName(current) })];
    },
  };
}
