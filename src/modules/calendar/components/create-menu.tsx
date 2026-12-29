import { ChevronDown, Plus } from 'lucide-react';
import { useCloseOutside } from '@/shared/hooks/use-close-outside';
import { cn } from '@/shared/utils/cn';
import { CALENDAR_TEXT, EVENT_TYPES } from '../calendar.constants';
import type { CreateMenuProps } from '../calendar-props.types';

/** "+ Create" with the kinds of events. */
export function CreateMenu({ types, onCreate }: CreateMenuProps) {
  const menuRef = useCloseOutside();

  return (
    <details ref={menuRef} className="relative w-fit">
      <summary className="rounded-card border-line flex h-12 list-none items-center gap-2 border bg-white px-4 font-medium shadow-md hover:bg-slate-50">
        <Plus size={20} />
        {CALENDAR_TEXT.CREATE}
        <ChevronDown size={16} />
      </summary>
      <ul className="border-line absolute left-0 z-30 mt-1 w-48 rounded-xl border bg-white p-1 shadow-lg">
        {types.map((type) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => {
                menuRef.current?.removeAttribute('open');
                onCreate(type);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-slate-100"
            >
              <span className={cn('size-3 rounded-sm', EVENT_TYPES[type].square)} />
              {EVENT_TYPES[type].label}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
