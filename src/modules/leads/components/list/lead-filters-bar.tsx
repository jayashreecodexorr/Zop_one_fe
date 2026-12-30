import { Funnel, LayoutGrid, List, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { FilterSelect } from '@/shared/components/ui/select';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { useLeadStatuses } from '../../hooks/use-lead-statuses';
import { FOLLOW_UP_OPTIONS, LEADS_TEXT } from '../../leads.constants';
import { filterChanged, viewChanged } from '../../leads.slice';
import type { LeadFilters } from '../../leads.types';
import type { LeadFiltersBarProps } from './lead-list.types';

export function LeadFiltersBar({ owners }: LeadFiltersBarProps) {
  const dispatch = useAppDispatch();
  const { filters, view } = useAppSelector((state) => state.leads);
  const { filterOptions } = useLeadStatuses();
  const { optionsOf } = useLeadOptions();
  const [isExpanded, setIsExpanded] = useState(false);
  const change = (patch: LeadFilters) => dispatch(filterChanged(patch));

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <FilterSelect
        label={LEADS_TEXT.STATUS}
        options={filterOptions}
        value={filters.status_code}
        onChange={(status) => change({ status_code: status })}
      />
      <FilterSelect
        label={LEADS_TEXT.OWNER}
        options={owners.map(({ id, name }) => ({ value: id, label: name }))}
        value={filters.owner}
        onChange={(owner) => change({ owner })}
      />
      <FilterSelect
        label={LEADS_TEXT.SOURCE}
        options={optionsOf('lead_source', filters.source_id)}
        value={filters.source_id}
        onChange={(source) => change({ source_id: source })}
      />
      <FilterSelect
        label={LEADS_TEXT.TYPE}
        options={optionsOf('purchase_type', filters.purchase_type)}
        value={filters.purchase_type}
        onChange={(type) => change({ purchase_type: type })}
      />
      <FilterSelect
        label={LEADS_TEXT.JOURNEY}
        options={optionsOf('journey_stage', filters.journey)}
        value={filters.journey}
        onChange={(journey) => change({ journey })}
      />
      <Button
        variant="outline"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((value) => !value)}
      >
        <Funnel size={15} />
        {LEADS_TEXT.MORE_FILTERS}
      </Button>
      {/* An active filter stays visible, also when it came from a dashboard link */}
      {(isExpanded || filters.follow_up) && (
        <FilterSelect
          label={LEADS_TEXT.FOLLOW_UP}
          options={FOLLOW_UP_OPTIONS}
          value={filters.follow_up}
          onChange={(followUp) => change({ follow_up: followUp })}
        />
      )}
      <div className="border-line ml-auto flex rounded-md border max-md:hidden">
        <IconButton
          icon={List}
          label={LEADS_TEXT.LIST_VIEW}
          aria-pressed={view === 'list'}
          isActive={view === 'list'}
          onClick={() => dispatch(viewChanged('list'))}
        />
        <IconButton
          icon={LayoutGrid}
          label={LEADS_TEXT.GRID_VIEW}
          aria-pressed={view === 'grid'}
          isActive={view === 'grid'}
          onClick={() => dispatch(viewChanged('grid'))}
        />
      </div>
      <ButtonLink href={ROUTES.NEW_LEAD}>
        <Plus size={16} />
        {LEADS_TEXT.ADD}
      </ButtonLink>
    </div>
  );
}
