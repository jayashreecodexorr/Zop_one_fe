import { SavedFilterMenu, SaveFilterMenu } from '@/modules/saved-filters';
import { FILTER_TEXT } from '../inventory-filters.constants';
import type { InventoryFilterBarProps } from '../inventory-filters.types';
import {
  ALL_VIEW,
  canSaveView,
  clearedOf,
  openedOf,
  viewOf,
  withoutGroup,
} from '../inventory-filters.utils';
import { useGetInventoryFiltersQuery } from '../inventory.api';
import { FilterChips } from './filter-chips';

/** The saved filters, the filters in use, and Save when they differ from the open saved filter. */
export function InventoryFilterBar({ filters, chips, onApply }: InventoryFilterBarProps) {
  const { data: saved = [] } = useGetInventoryFiltersQuery();
  const open = saved.find(({ id }) => id === filters.saved);
  const menu = { saved, openId: open?.id };

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <SavedFilterMenu
        allLabel={FILTER_TEXT.ALL}
        {...menu}
        onOpen={(id) => {
          const next = saved.find((filter) => filter.id === id);
          onApply(openedOf(next ?? ALL_VIEW, filters.search, next?.id));
        }}
      />
      <FilterChips
        chips={chips}
        onRemove={(group) => onApply(withoutGroup(filters, group))}
        onClear={() => onApply(clearedOf(filters))}
      />
      {canSaveView(filters, open) && (
        <span className="ml-auto">
          <SaveFilterMenu
            list="inventory"
            view={viewOf(filters)}
            {...menu}
            onSaved={(id) => onApply({ ...filters, saved: id })}
          />
        </span>
      )}
    </div>
  );
}
