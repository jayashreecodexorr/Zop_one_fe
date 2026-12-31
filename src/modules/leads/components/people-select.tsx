import { X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { DropdownList } from '@/shared/components/ui/dropdown-list';
import { useCombobox } from '@/shared/hooks/use-combobox';
import { cn } from '@/shared/utils/cn';
import { searchOptions } from '@/shared/utils/search-options';
import type { PeopleSelectProps } from '../lead-options.types';
import { usePeople } from '../hooks/use-people';
import { TEAM_TEXT } from '../leads.constants';

/** Any number of people of the team, for example the BDC agents of a lead. */
export function PeopleSelect({ label, value, onChange, saved, className }: PeopleSelectProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const { people, options } = usePeople(saved);
  const chosen = value.flatMap((id) => people.find((person) => person.id === id) ?? []);
  const items = searchOptions(options, text);
  const remove = (id: string) => onChange(value.filter((item) => item !== id));

  const { anchorRef, open, close, setActiveIndex, inputProps, listProps } = useCombobox(
    items,
    ({ value: id }) => {
      if (value.includes(id)) remove(id);
      else onChange([...value, id]);
      setText('');
    },
    true,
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
      className={cn(
        'border-line flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 border bg-white px-2 py-1 text-sm',
        className,
      )}
    >
      {chosen.map(({ id, name, title }) => (
        <span
          key={id}
          className="flex max-w-full items-center gap-1.5 rounded-md bg-slate-100 py-0.5 pr-1 pl-1 text-xs"
        >
          <Avatar name={name} size="xs" />
          <span className="truncate font-medium">{name}</span>
          <span className="text-muted truncate">{title}</span>
          <button
            type="button"
            title={TEAM_TEXT.REMOVE}
            aria-label={`${TEAM_TEXT.REMOVE} ${name}`}
            onClick={() => remove(id)}
            className="text-muted hover:text-ink flex"
          >
            <X size={13} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        {...inputProps}
        aria-label={label}
        placeholder={chosen.length === 0 ? TEAM_TEXT.NONE : TEAM_TEXT.ADD}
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
      <DropdownList {...listProps} value="" values={value} />
    </div>
  );
}
