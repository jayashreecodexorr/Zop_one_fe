import type { SelectOption } from '@/shared/types/common.types';
import { useGetLeadStatusesQuery } from '../leads.api';
import type { LeadStatus, LeadStatusItem } from '../leads.types';

const NO_STATUSES: readonly LeadStatusItem[] = [];

const optionOf = ({ code, label }: LeadStatusItem): SelectOption<LeadStatus> => ({
  value: code,
  label,
});

/** "in_finance" reads as "in finance" until the names are loaded, or if they cannot be. */
const plainName = (code: LeadStatus): string => code.replaceAll('_', ' ');

/** The names and choices of the lead statuses, from the backend. */
export function useLeadStatuses() {
  const { data: statuses = NO_STATUSES } = useGetLeadStatusesQuery();

  return {
    labelOf: (code: LeadStatus): string =>
      statuses.find((status) => status.code === code)?.label ?? plainName(code),
    /** For filters: the ones in use, open and closed. */
    filterOptions: statuses.filter((status) => status.is_active).map(optionOf),
    /** For an open lead: what it can move to, and the status it has even if that is not offered now. */
    openOptionsOf: (current: LeadStatus): SelectOption<LeadStatus>[] => {
      const options = statuses
        .filter(({ code, is_open: isOpen, is_active: isActive }) =>
          code === current ? true : isOpen && isActive,
        )
        .map(optionOf);
      return options.length > 0 ? options : [{ value: current, label: plainName(current) }];
    },
  };
}
