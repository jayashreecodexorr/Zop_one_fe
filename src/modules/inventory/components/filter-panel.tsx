import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { SelectField } from '@/shared/components/ui/select';
import { CONDITION_OPTIONS, DAY_RANGES, FILTER_TEXT } from '../inventory-filters.constants';
import type { FilterDraft, FilterPanelProps, RangeFieldsProps } from '../inventory-filters.types';
import { appliedOf, clearedOf, draftOf, rangeErrorOf } from '../inventory-filters.utils';

const INPUT =
  'border-line placeholder:text-muted h-9 w-full min-w-0 rounded-md border bg-white pr-2 text-sm aria-invalid:border-danger';

/** A min and a max box side by side, with the unit inside each. */
function RangeFields({ label, unit, min, max, error, onMin, onMax }: RangeFieldsProps) {
  const box = (name: string, value: string, onChange: (next: string) => void) => (
    <label className="relative flex-1">
      <span className="text-muted pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs">
        {unit}
      </span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={value}
        placeholder={name}
        aria-label={`${label} ${name}`}
        aria-invalid={error !== undefined}
        onChange={({ target }) => onChange(target.value)}
        className={`${INPUT} pl-8`}
      />
    </label>
  );

  return (
    <fieldset className="flex flex-col gap-1 text-xs">
      <legend className="mb-1 font-medium">{label}</legend>
      <div className="flex items-center gap-2">
        {box(FILTER_TEXT.MIN, min, onMin)}
        <span className="text-muted">–</span>
        {box(FILTER_TEXT.MAX, max, onMax)}
      </div>
      {error && <p className="text-danger">{error}</p>}
    </fieldset>
  );
}

/** The filters while the popover is open; nothing changes before Apply. */
export function FilterPanel({ filters, onApply, onClose }: FilterPanelProps) {
  const { optionsOf } = useLeadOptions();
  const [draft, setDraft] = useState(() => draftOf(filters));
  const set = (patch: Partial<FilterDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const priceError = rangeErrorOf(draft.min_price, draft.max_price);
  const kmError = rangeErrorOf(draft.min_km, draft.max_km);

  const finish = (next: typeof filters) => {
    onApply(next);
    onClose();
  };

  return (
    <form
      aria-label={FILTER_TEXT.FILTERS}
      onSubmit={(event) => {
        event.preventDefault();
        if (!priceError && !kmError) finish(appliedOf(filters, draft));
      }}
      className="border-line absolute top-full right-0 z-30 mt-1 flex w-80 flex-col gap-3 rounded-md border bg-white p-3 shadow-lg"
    >
      <SelectField
        label={FILTER_TEXT.STATUS}
        placeholder={FILTER_TEXT.ANY}
        options={optionsOf('availability', draft.status)}
        value={draft.status}
        onChange={(status) => set({ status })}
      />
      <SelectField
        label={FILTER_TEXT.DAYS}
        placeholder={FILTER_TEXT.ANY}
        options={DAY_RANGES}
        value={draft.days}
        onChange={(days) => set({ days })}
      />
      <RangeFields
        label={FILTER_TEXT.PRICE}
        unit={FILTER_TEXT.DOLLAR}
        min={draft.min_price}
        max={draft.max_price}
        error={priceError}
        onMin={(minPrice) => set({ min_price: minPrice })}
        onMax={(maxPrice) => set({ max_price: maxPrice })}
      />
      <RangeFields
        label={FILTER_TEXT.ODOMETER}
        unit={FILTER_TEXT.KM}
        min={draft.min_km}
        max={draft.max_km}
        error={kmError}
        onMin={(minKm) => set({ min_km: minKm })}
        onMax={(maxKm) => set({ max_km: maxKm })}
      />
      <SelectField
        label={FILTER_TEXT.CONDITION}
        placeholder={FILTER_TEXT.ANY}
        options={CONDITION_OPTIONS}
        value={draft.condition}
        onChange={(condition) => set({ condition })}
      />
      <div className="border-line -mx-3 flex justify-end gap-2 border-t px-3 pt-3">
        <Button type="button" variant="outline" onClick={() => finish(clearedOf(filters))}>
          {FILTER_TEXT.RESET}
        </Button>
        <Button type="submit" disabled={priceError !== undefined || kmError !== undefined}>
          {FILTER_TEXT.APPLY}
        </Button>
      </div>
    </form>
  );
}
