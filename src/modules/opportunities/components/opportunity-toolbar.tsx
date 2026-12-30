import { LayoutGrid, List, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCan } from '@/modules/auth';
import { useGetLeadStatsQuery, useLeadOptions } from '@/modules/leads';
import { ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { DAYS_OPTIONS, OPPORTUNITY_TEXT } from '../opportunities.constants';
import type { OpportunityToolbarProps } from '../opportunities.types';

export function OpportunityToolbar({
  view,
  filters,
  onChange,
  mode,
  onModeChange,
}: OpportunityToolbarProps) {
  const canCreate = useCan('leads.create');
  const { data: stats } = useGetLeadStatsQuery(undefined, { skip: view !== 'all' });
  const { optionsOf } = useLeadOptions();
  const [vehicle, setVehicle] = useState(filters.vehicle ?? '');
  const typed = useDebounce(vehicle.trim());

  useEffect(() => {
    if (typed !== (filters.vehicle ?? '')) onChange({ ...filters, vehicle: typed || undefined });
  }, [typed, filters, onChange]);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      {view === 'all' && (
        <FilterSelect
          label={OPPORTUNITY_TEXT.SALESPERSON}
          options={(stats?.owners ?? []).map(({ id, name }) => ({ value: id, label: name }))}
          value={filters.owner}
          onChange={(owner) => onChange({ ...filters, owner })}
        />
      )}
      <FilterSelect
        label={OPPORTUNITY_TEXT.SOURCE}
        options={optionsOf('lead_source', filters.source_id)}
        value={filters.source_id}
        onChange={(source) => onChange({ ...filters, source_id: source })}
      />
      <SearchInput
        label={OPPORTUNITY_TEXT.VEHICLE}
        placeholder={OPPORTUNITY_TEXT.SEARCH_VEHICLE}
        value={vehicle}
        onChange={(event) => setVehicle(event.target.value)}
        className="h-8.5 w-44 rounded-md bg-white text-compact"
      />
      <FilterSelect
        label={OPPORTUNITY_TEXT.DAYS}
        options={DAYS_OPTIONS}
        value={filters.min_days === undefined ? undefined : String(filters.min_days)}
        onChange={(days) => onChange({ ...filters, min_days: days ? Number(days) : undefined })}
      />
      <div
        role="group"
        aria-label={OPPORTUNITY_TEXT.VIEW}
        className="border-line ml-auto flex rounded-md border bg-white"
      >
        <IconButton
          icon={LayoutGrid}
          label={OPPORTUNITY_TEXT.BOARD}
          aria-pressed={mode === 'board'}
          isActive={mode === 'board'}
          onClick={() => onModeChange('board')}
        />
        <IconButton
          icon={List}
          label={OPPORTUNITY_TEXT.LIST}
          aria-pressed={mode === 'list'}
          isActive={mode === 'list'}
          onClick={() => onModeChange('list')}
        />
      </div>
      {canCreate && (
        <ButtonLink href={ROUTES.NEW_LEAD}>
          <Plus size={16} />
          {OPPORTUNITY_TEXT.ADD_LEAD}
        </ButtonLink>
      )}
    </div>
  );
}
