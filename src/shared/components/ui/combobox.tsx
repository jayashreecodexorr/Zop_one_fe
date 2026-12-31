import { ChevronDown, X } from 'lucide-react';
import { useId, useRef } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { useCombobox } from '../../hooks/use-combobox';
import { cn } from '../../utils/cn';
import { DropdownList } from './dropdown-list';
import type { ComboboxProps, DropdownOption } from './dropdown.types';

const sameText = (first: string, second: string): boolean =>
  first.toLowerCase() === second.toLowerCase();

/** A text field with the shared option list: pick a saved value or type a new one. */
export function Combobox({
  label,
  value,
  options,
  error,
  hint,
  isRequired = false,
  onChange,
}: ComboboxProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const text = value.trim();
  const isSaved = options.some((option) => sameText(option, text));
  const search = text.toLowerCase();
  // Names that start with the text come first
  const matches =
    !text || isSaved
      ? options
      : options
          .filter((option) => option.toLowerCase().includes(search))
          .sort(
            (first, second) =>
              Number(!first.toLowerCase().startsWith(search)) -
              Number(!second.toLowerCase().startsWith(search)),
          );
  const items: DropdownOption[] = [
    ...matches.map((option) => ({ value: option, label: option })),
    ...(text && !isSaved
      ? [{ value: text, label: `${COMMON_TEXT.ADD} "${text}"`, isNew: true }]
      : []),
  ];
  const { anchorRef, open, close, setActiveIndex, inputProps, listProps } = useCombobox(
    items,
    (option) => onChange(option.value),
  );

  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <label htmlFor={inputId} className="font-medium">
        {label}
        {isRequired && <span className="text-danger"> *</span>}
      </label>
      <div ref={anchorRef} className="relative">
        <input
          ref={inputRef}
          id={inputId}
          {...inputProps}
          aria-invalid={error !== undefined}
          value={value}
          onBlur={close}
          onChange={({ target }) => {
            onChange(target.value);
            setActiveIndex(target.value.trim() ? 0 : -1);
            open();
          }}
          className={cn(
            'h-10 w-full rounded-xl border bg-white pr-14 pl-3 text-sm',
            error ? 'border-danger' : 'border-line',
          )}
        />
        {value && (
          <button
            type="button"
            aria-label={`${COMMON_TEXT.CLEAR} ${label}`}
            title={COMMON_TEXT.CLEAR}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="text-muted hover:text-ink absolute top-1/2 right-8 flex -translate-y-1/2"
          >
            <X size={15} />
          </button>
        )}
        <ChevronDown
          size={16}
          className="text-muted pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
        />
      </div>
      {error ? (
        <p className="text-danger">{error}</p>
      ) : (
        hint && <p className="text-muted">{hint}</p>
      )}
      <DropdownList {...listProps} value={text} />
    </div>
  );
}
