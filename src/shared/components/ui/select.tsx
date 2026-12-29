import { ChevronDown, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { INLINE_FIELD } from '../../constants/field.constants';
import { COMMON_TEXT } from '../../constants/text.constants';
import { useDropdown } from '../../hooks/use-dropdown';
import { cn } from '../../utils/cn';
import { DropdownList } from './dropdown-list';
import type { DropdownOption } from './dropdown.types';
import type { FilterSelectProps, SelectBoxProps, SelectFieldProps, SelectProps } from './ui.types';

const TRIGGER = {
  icon: 'flex size-8 items-center justify-center rounded-md',
  plain: 'flex h-6.5 items-center rounded-md bg-transparent pr-5 pl-1 text-xs',
  box: 'border-line flex h-8.5 w-full items-center rounded-md border bg-white pr-7 text-button',
} as const;

/** The one dropdown of the app: a button that opens the shared option list. */
export function SelectBox({
  label,
  options,
  value,
  onChange,
  onClear,
  placeholder,
  className,
  hasDot = false,
  isPlain = false,
  icon: Icon,
}: SelectBoxProps) {
  const items: readonly DropdownOption[] =
    placeholder === undefined ? options : [{ value: '', label: placeholder }, ...options];
  const {
    listId,
    optionId,
    anchorRef,
    listRef,
    isOpen,
    setIsOpen,
    activeIndex,
    setActiveIndex,
    close,
    handleArrows,
  } = useDropdown<HTMLButtonElement>(items.length);
  const selected = options.find((option) => option.value === value);
  const hasClear = onClear !== undefined && value !== '' && !Icon;

  const pick = ({ value: next }: DropdownOption) => {
    if (next !== value) onChange(next);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (handleArrows(event) || !isOpen) return;
    const option = items[activeIndex];
    if ((event.key === 'Enter' || event.key === ' ') && option) {
      event.preventDefault();
      pick(option);
    }
  };

  return (
    <span className={cn('relative inline-flex', className)}>
      <button
        ref={anchorRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        popoverTarget={listId}
        onClick={(event) => event.currentTarget.focus()}
        onKeyDown={handleKeyDown}
        onBlur={close}
        className={cn(
          'font-medium',
          Icon && TRIGGER.icon,
          Icon && (value ? 'bg-tint text-primary' : 'text-slate-700 hover:bg-slate-100'),
          !Icon && (isPlain ? TRIGGER.plain : TRIGGER.box),
          !Icon && !isPlain && (hasDot ? 'pl-7' : 'pl-3'),
        )}
      >
        {Icon ? (
          <Icon size={17} />
        ) : (
          <span className="truncate">{selected?.label ?? placeholder}</span>
        )}
      </button>
      {hasDot && (
        <span className="pointer-events-none absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-full bg-slate-400" />
      )}
      {hasClear && (
        <button
          type="button"
          aria-label={`${COMMON_TEXT.CLEAR} ${label}`}
          title={COMMON_TEXT.CLEAR}
          onClick={onClear}
          className={cn(
            'text-muted hover:text-ink absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full',
            isPlain ? 'right-0.5' : 'right-2',
          )}
        >
          <X size={isPlain ? 13 : 15} />
        </button>
      )}
      {!Icon && !hasClear && (
        <ChevronDown
          size={isPlain ? 13 : 16}
          className={cn(
            'text-muted pointer-events-none absolute top-1/2 -translate-y-1/2',
            isPlain ? 'right-1' : 'right-2',
          )}
        />
      )}
      <DropdownList
        id={listId}
        optionId={optionId}
        anchorRef={anchorRef}
        listRef={listRef}
        mode="auto"
        options={items}
        value={value}
        isOpen={isOpen}
        activeIndex={activeIndex}
        onPick={pick}
        onOpenChange={(isNowOpen) => {
          setIsOpen(isNowOpen);
          setActiveIndex(items.findIndex((option) => option.value === value));
        }}
      />
    </span>
  );
}

/** Always has a value. */
export function Select<T extends string>({ options, onChange, ...props }: SelectProps<T>) {
  const handleChange = (next: string) => {
    const option = options.find((item) => item.value === next);
    if (option) onChange(option.value);
  };
  return <SelectBox {...props} options={options} onChange={handleChange} />;
}

/** Starts with the label; the cross or the label in the list clears the filter. */
export function FilterSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  ...props
}: FilterSelectProps<T>) {
  return (
    <SelectBox
      label={label}
      placeholder={label}
      options={options}
      {...props}
      value={value ?? ''}
      onChange={(next) => onChange(options.find((item) => item.value === next)?.value)}
      onClear={() => onChange(undefined)}
    />
  );
}

export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder,
  isInline = false,
  isRequired = false,
}: SelectFieldProps<T>) {
  return (
    <div className={cn('flex flex-col gap-1.5 text-xs', isInline && INLINE_FIELD.ROW)}>
      <span aria-hidden className={cn('font-medium', isInline && INLINE_FIELD.LABEL)}>
        {label}
        {isRequired && <span className="text-danger"> *</span>}
      </span>
      <SelectBox
        label={label}
        placeholder={placeholder}
        options={options}
        value={value}
        onChange={(next) => onChange(options.find((item) => item.value === next)?.value ?? '')}
        onClear={placeholder === undefined ? undefined : () => onChange('')}
        className={cn(
          '[&>button]:rounded-xl [&>button]:text-sm',
          isInline ? '[&>button]:h-9.5' : '[&>button]:h-10',
        )}
      />
    </div>
  );
}
