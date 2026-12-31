import { useState } from 'react';
import { useGetVehiclesQuery } from '@/modules/inventory';
import { useGetLeadQuery } from '@/modules/leads';
import { SearchInput } from '@/shared/components/ui/search-input';
import { OPTION_NAME_MAX } from '@/shared/constants/validation.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { CHAT_VEHICLES_LIMIT, CONVERSATION_TEXT } from '../conversations.constants';
import { messageVehicleOf } from '../conversations.utils';
import type { VehicleStripProps } from './conversations-props.types';
import { VehicleCard } from './vehicle-card';

/** The vehicles the customer wants, then the inventory; the chosen ones go with the message. */
export function VehicleStrip({ leadId, selected, onToggle }: VehicleStripProps) {
  const [text, setText] = useState('');
  const query = useDebounce(text.trim());
  const { data: lead } = useGetLeadQuery(leadId);
  const { data } = useGetVehiclesQuery({
    ...(query && { search: query }),
    is_available: true,
    page: 1,
    limit: CHAT_VEHICLES_LIMIT,
  });
  const interested = (lead?.vehicles ?? []).flatMap(({ inventory }) =>
    inventory ? [messageVehicleOf(inventory)] : [],
  );
  const isInterested = (id: string) => interested.some((vehicle) => vehicle.id === id);
  const wanted = interested.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()));
  // A chosen vehicle stays in sight while another one is searched
  const all = [...(query ? selected : []), ...wanted, ...(data?.items ?? []).map(messageVehicleOf)];
  const vehicles = [...new Map(all.map((vehicle) => [vehicle.id, vehicle])).values()];

  return (
    <div className="flex items-center gap-2 px-2 pt-1.5">
      <SearchInput
        label={CONVERSATION_TEXT.SEARCH_VEHICLES}
        placeholder={CONVERSATION_TEXT.SEARCH_VEHICLES}
        maxLength={OPTION_NAME_MAX}
        value={text}
        onChange={({ target }) => setText(target.value)}
        className="h-9 w-44 shrink-0 rounded-md px-2 text-xs"
      />
      <div
        role="group"
        aria-label={CONVERSATION_TEXT.VEHICLES}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto [scrollbar-width:none]"
      >
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            isSelected={selected.some(({ id }) => id === vehicle.id)}
            isInterested={isInterested(vehicle.id)}
            onToggle={onToggle}
          />
        ))}
        {data && vehicles.length === 0 && (
          <p className="text-muted text-xs">{CONVERSATION_TEXT.NO_VEHICLES}</p>
        )}
      </div>
    </div>
  );
}
