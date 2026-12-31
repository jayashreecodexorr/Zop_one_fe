import { ChevronDown, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { useDropdown } from '../../hooks/use-dropdown';
import { cn } from '../../utils/cn';
import { DropdownList } from './dropdown-list';
import type { MultiFilterProps } from './multi-filter.types';

/** Names shown on the button before the rest becomes a number. */
const NAMES_SHOWN = 2;

/** A filter with several choices. It turns black and shows them when it is on. */
export function MultiFilter<T extends string>({
  label,
  options,
  values,
  onChange,
}: MultiFilterProps<T>) {
  const { listId, optionId, close, handleArrows, setIsOpen, setActiveIndex, ...list } =
    useDropdown<HTMLButtonElement>(options.length);
  const { anchorRef, isOpen, activeIndex } = list;
  const chosen = options.filter(({ value }) => values.includes(value));
  const isOn = values.length > 0;
  const names = chosen.slice(0, NAMES_SHOWN).map((option) => option.label);
  const rest = chosen.length - names.length;

  const toggle = (picked: string) =>
    onChange(
      options
        .map(({ value }) => value)
        .filter((value) => (value === picked) !== values.includes(value)),
    );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (handleArrows(event) || !isOpen) return;
    const option = options[activeIndex];
    if ((event.key === 'Enter' || event.key === ' ') && option) {
      event.preventDefault();
      toggle(option.value);
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        ref={anchorRef}
        type="button"
        role="combobox"
        aria-label={isOn ? `${label}: ${chosen.map((option) => option.label).join(', ')}` : label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        popoverTarget={listId}
        onClick={(event) => event.currentTarget.focus()}
        onKeyDown={handleKeyDown}
        onBlur={close}
        className={cn(
          'flex h-8.5 items-center rounded-md border pr-7 pl-3 text-button font-medium',
          isOn ? 'border-primary bg-primary text-white' : 'border-line bg-white',
        )}
      >
        <span className="max-w-64 truncate">
          {isOn ? `${label}: ${names.join(', ')}${rest > 0 ? ` +${rest}` : ''}` : label}
        </span>
      </button>
      {isOn ? (
        <button
          type="button"
          aria-label={`${COMMON_TEXT.CLEAR} ${label}`}
          title={COMMON_TEXT.CLEAR}
          onClick={() => onChange([])}
          className="absolute top-1/2 right-2 flex -translate-y-1/2 text-white/70 hover:text-white"
        >
          <X size={14} />
        </button>
      ) : (
        <ChevronDown
          size={16}
          className="text-muted pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
        />
      )}
      <DropdownList
        id={listId}
        optionId={optionId}
        anchorRef={anchorRef}
        listRef={list.listRef}
        mode="auto"
        options={options}
        value=""
        values={values}
        isOpen={isOpen}
        activeIndex={activeIndex}
        onPick={({ value }) => toggle(value)}
        onOpenChange={(isNowOpen) => {
          setIsOpen(isNowOpen);
          setActiveIndex(-1);
        }}
      />
    </span>
  );
}
