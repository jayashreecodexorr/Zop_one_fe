import { X } from 'lucide-react';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { LEADS_TEXT } from '../../leads.constants';
import { linkFilterCleared } from '../../leads.slice';

/** Filters that came with a link; they have no dropdown, so they show here and can be removed. */
export function LinkFilterChips() {
  const dispatch = useAppDispatch();
  const { journey, inventory_vehicle_id: vehicle } = useAppSelector(
    (state) => state.leads.linkFilters,
  );
  const { labelOf } = useLeadOptions();
  const chips = [
    ...(journey
      ? [
          {
            key: 'journey' as const,
            text: `${LEADS_TEXT.STAGE}: ${labelOf('journey_stage', journey)}`,
          },
        ]
      : []),
    ...(vehicle ? [{ key: 'inventory_vehicle_id' as const, text: LEADS_TEXT.ONE_VEHICLE }] : []),
  ];

  return chips.map(({ key, text }) => (
    <button
      key={key}
      type="button"
      title={COMMON_TEXT.CLEAR}
      onClick={() => dispatch(linkFilterCleared(key))}
      className="bg-primary flex h-8.5 items-center gap-2 rounded-md px-3 text-button font-medium text-white"
    >
      {text}
      <X size={14} className="text-white/70" />
    </button>
  ));
}
