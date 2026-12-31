import { SavedFilterMenu, SaveFilterMenu } from '@/modules/saved-filters';
import { MultiFilter } from '@/shared/components/ui/multi-filter';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { useLeadStatuses } from '../../hooks/use-lead-statuses';
import { useSavedFilter } from '../../hooks/use-saved-filter';
import { FOLLOW_UP_OPTIONS, LEADS_TEXT, UNASSIGNED_OWNER } from '../../leads.constants';
import { filterChanged } from '../../leads.slice';
import type { LeadFilters } from '../../leads.types';
import type { LeadStatsProps } from './lead-list.types';
import { LinkFilterChips } from './link-filter-chips';

export function LeadFiltersBar({ stats }: LeadStatsProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.leads.filters);
  const { filterOptions } = useLeadStatuses();
  const { optionsOf } = useLeadOptions();
  const { menu, view, canSave, openFilter, markSaved } = useSavedFilter();
  /** With the number of leads, for example "Overdue (6)". */
  const followUps = FOLLOW_UP_OPTIONS.map((option) => {
    const count = stats?.follow_up?.[option.value];
    return count === undefined ? option : { ...option, label: `${option.label} (${count})` };
  });
  const change = (patch: LeadFilters) => dispatch(filterChanged(patch));

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <SavedFilterMenu allLabel={LEADS_TEXT.ALL} {...menu} onOpen={openFilter} />
      <span aria-hidden className="bg-line h-5 w-px" />
      <MultiFilter
        label={LEADS_TEXT.STATUS}
        options={filterOptions}
        values={filters.status ?? []}
        onChange={(status) => change({ status })}
      />
      <MultiFilter
        label={LEADS_TEXT.OWNER}
        options={[
          ...(stats?.owners ?? []).map(({ id, name }) => ({ value: id, label: name })),
          { value: UNASSIGNED_OWNER, label: LEADS_TEXT.UNASSIGNED },
        ]}
        values={filters.assigned_to ?? []}
        onChange={(owners) => change({ assigned_to: owners })}
      />
      <MultiFilter
        label={LEADS_TEXT.SOURCE}
        options={optionsOf('lead_source')}
        values={filters.source ?? []}
        onChange={(source) => change({ source })}
      />
      <MultiFilter
        label={LEADS_TEXT.TYPE}
        options={optionsOf('lead_type')}
        values={filters.lead_type ?? []}
        onChange={(types) => change({ lead_type: types })}
      />
      <MultiFilter
        label={LEADS_TEXT.FOLLOW_UP}
        options={followUps}
        values={filters.follow_up ?? []}
        onChange={(due) => change({ follow_up: due })}
      />
      <LinkFilterChips />
      <span className="ml-auto flex items-center gap-2">
        {canSave && <SaveFilterMenu list="leads" view={view} {...menu} onSaved={markSaved} />}
      </span>
    </div>
  );
}
