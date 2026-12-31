import { ChevronDown, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useGetVehiclesQuery, vehicleName } from '@/modules/inventory';
import { DropdownList } from '@/shared/components/ui/dropdown-list';
import { OPTION_NAME_MAX } from '@/shared/constants/validation.constants';
import { useCombobox } from '@/shared/hooks/use-combobox';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { searchOptions } from '@/shared/utils/search-options';
import { CREATE_LEAD_TEXT, VEHICLE_RESULTS_LIMIT } from './lead-create.constants';
import type { VehiclePickerProps } from './lead-create.types';
import { vehicleOptionsOf } from './lead-form.utils';

/**
 * A dropdown of the inventory (in stock or in transit, not sold) with the search inside. The search
 * also finds a stock number or VIN. The first vehicle is the primary one.
 */
export function VehiclePicker({ vehicles, primaryId, onAdd, onRemove }: VehiclePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const query = useDebounce(text.trim());
  const { data, isFetching } = useGetVehiclesQuery({
    ...(query && { search: query }),
    is_available: true,
    page: 1,
    limit: VEHICLE_RESULTS_LIMIT,
  });
  const found = data?.items ?? [];
  const options = vehicleOptionsOf(found);
  // Until the answer to the typed text is there, the last one is narrowed down here
  const isCurrent = query === text.trim() && !isFetching;
  const items = isCurrent ? options : searchOptions(options, text);

  const { anchorRef, open, close, setActiveIndex, inputProps, listProps } = useCombobox(
    items,
    ({ value: id }) => {
      const vehicle = found.find((item) => item.id === id);
      if (vehicles.some((item) => item.id === id)) onRemove(id);
      else if (vehicle) onAdd(vehicle);
      setText('');
    },
  );

  return (
    <div
      ref={anchorRef}
      onMouseDown={(event) => {
        // A click anywhere in the box types in it
        if (event.target === inputRef.current) return;
        event.preventDefault();
        inputRef.current?.focus();
      }}
      className="border-line focus-within:border-primary relative flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border bg-white py-1 pr-8 pl-2 text-sm"
    >
      {vehicles.map((vehicle) => {
        const name = vehicleName(vehicle);
        return (
          <span
            key={vehicle.id}
            className="flex max-w-full items-center gap-1.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs"
          >
            <span className="truncate font-medium">{name}</span>
            {vehicles.length > 1 && vehicle.id === primaryId && (
              <span className="text-muted">{CREATE_LEAD_TEXT.PRIMARY}</span>
            )}
            <button
              type="button"
              title={CREATE_LEAD_TEXT.REMOVE}
              aria-label={`${CREATE_LEAD_TEXT.REMOVE} ${name}`}
              onClick={() => onRemove(vehicle.id)}
              className="text-muted hover:text-ink flex"
            >
              <X size={13} />
            </button>
          </span>
        );
      })}
      <input
        ref={inputRef}
        {...inputProps}
        aria-label={CREATE_LEAD_TEXT.VEHICLES}
        maxLength={OPTION_NAME_MAX}
        placeholder={
          vehicles.length === 0 ? CREATE_LEAD_TEXT.CHOOSE_VEHICLE : CREATE_LEAD_TEXT.ADD_VEHICLE
        }
        value={text}
        onBlur={() => {
          setText('');
          close();
        }}
        onChange={({ target }) => {
          setText(target.value);
          setActiveIndex(target.value.trim() ? 0 : -1);
          open();
        }}
        className="placeholder:text-muted h-6 min-w-20 flex-1 bg-transparent px-1 outline-none"
      />
      <ChevronDown
        size={16}
        className="text-muted pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
      />
      <DropdownList {...listProps} value="" values={vehicles.map(({ id }) => id)} />
    </div>
  );
}
