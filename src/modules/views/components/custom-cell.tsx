import { useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { cn } from '@/shared/utils/cn';
import { CUSTOM_COLUMNS_TEXT } from '../views.constants';
import type { CustomCellProps } from '../views.types';
import { cleanCustomValue, customValueText } from '../views.utils';

const LAST_DAY = '9999-12-31';

/** The value of a custom column. A click edits it in the table; Enter or leaving saves, Esc does not. */
export function CustomCell({ column, value, canEdit, onSave }: CustomCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const isCancelled = useRef(false);
  const text = customValueText(column.type, value);

  if (!canEdit) return <>{text}</>;

  const finish = ({ target }: FocusEvent<HTMLInputElement>) => {
    setIsEditing(false);
    // A date that is only half typed reads as empty and must not clear the saved one
    if (isCancelled.current || target.validity.badInput) return;
    const next = cleanCustomValue(column.type, target.value);
    if (next !== value) onSave(next);
  };
  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    isCancelled.current = event.key === 'Escape';
    event.currentTarget.blur();
  };

  return (
    // The row opens its record on a click
    <span className="block" onClick={(event) => event.stopPropagation()}>
      {isEditing ? (
        <input
          autoFocus
          type={column.type === 'date' ? 'date' : 'text'}
          inputMode={column.type === 'number' || column.type === 'money' ? 'decimal' : undefined}
          max={column.type === 'date' ? LAST_DAY : undefined}
          aria-label={column.label}
          defaultValue={value}
          onBlur={finish}
          onKeyDown={handleKey}
          className="border-primary h-7 w-36 rounded-md border bg-white px-1.5"
        />
      ) : (
        <button
          type="button"
          aria-label={`${column.label}: ${value ? text : CUSTOM_COLUMNS_TEXT.FILL}`}
          onClick={() => {
            isCancelled.current = false;
            setIsEditing(true);
          }}
          className={cn(
            'hover:border-line block h-7 max-w-60 min-w-20 truncate rounded-md border border-transparent px-1.5 text-left hover:bg-white',
            !value && 'text-muted',
          )}
        >
          {value ? text : `+ ${CUSTOM_COLUMNS_TEXT.FILL}`}
        </button>
      )}
    </span>
  );
}
