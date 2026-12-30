import { ChevronDown, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { OPTION_NAME_MAX } from '../../constants/validation.constants';
import { useCombobox } from '../../hooks/use-combobox';
import { cn } from '../../utils/cn';
import { searchOptions } from '../../utils/search-options';
import { DropdownList } from './dropdown-list';
import type { DropdownOption, SearchSelectFieldProps, SearchSelectProps } from './dropdown.types';

/**
 * A select you can type in: the list gets shorter with every letter. With `onAdd` a name that is not
 * in the list is saved and chosen at once. Text that was not picked goes away when you leave.
 */
export function SearchSelect({
  label,
  options,
  value,
  onChange,
  onAdd,
  placeholder,
  error,
  className,
}: SearchSelectProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Undefined while nothing is typed: the box then shows the chosen option
  const [text, setText] = useState<string>();
  const [isAdding, setIsAdding] = useState(false);
  const chosen = options.find((option) => option.value === value)?.label ?? '';
  const items = searchOptions(options, text ?? '', onAdd !== undefined);

  const pick = async (option: DropdownOption) => {
    if (!option.isNew || !onAdd) {
      setText(undefined);
      onChange(option.value);
      return;
    }
    setIsAdding(true);
    const added = await onAdd(option.value);
    setIsAdding(false);
    // On an error the typed name stays, to try again
    if (added === undefined) return;
    setText(undefined);
    onChange(added);
  };
  const { anchorRef, open, close, setActiveIndex, inputProps, listProps } = useCombobox(
    items,
    (option) => void pick(option),
  );
  const hasClear = placeholder !== undefined && value !== '' && text === undefined;

  return (
    <div ref={anchorRef} className="relative">
      <input
        ref={inputRef}
        {...inputProps}
        aria-label={label}
        aria-invalid={error !== undefined}
        aria-busy={isAdding}
        readOnly={isAdding}
        maxLength={OPTION_NAME_MAX}
        placeholder={chosen || placeholder}
        value={text ?? chosen}
        onFocus={(event) => {
          event.target.select();
          open();
        }}
        onBlur={() => {
          if (!isAdding) setText(undefined);
          close();
        }}
        onChange={({ target }) => {
          setText(target.value);
          setActiveIndex(target.value.trim() ? 0 : -1);
          open();
        }}
        className={cn(
          'w-full border bg-white pr-8 pl-3 text-sm font-medium text-ellipsis placeholder:font-medium',
          error ? 'border-danger' : 'border-line',
          isAdding && 'opacity-60',
          className,
        )}
      />
      {hasClear ? (
        <button
          type="button"
          aria-label={`${COMMON_TEXT.CLEAR} ${label}`}
          title={COMMON_TEXT.CLEAR}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          className="text-muted hover:text-ink absolute top-1/2 right-2 flex -translate-y-1/2"
        >
          <X size={15} />
        </button>
      ) : (
        <ChevronDown
          size={16}
          className="text-muted pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
        />
      )}
      <DropdownList {...listProps} value={value} />
    </div>
  );
}

/** A search select of a dialog, with its label above it. */
export function SearchSelectField({ isRequired = false, ...props }: SearchSelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <span aria-hidden className="font-medium">
        {props.label}
        {isRequired && <span className="text-danger"> *</span>}
      </span>
      <SearchSelect {...props} className="h-10 rounded-xl" />
      {props.error && <p className="text-danger">{props.error}</p>}
    </div>
  );
}
