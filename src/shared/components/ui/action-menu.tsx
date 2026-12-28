import { Ellipsis } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ActionMenuProps } from './ui.types';

/** "..." button with a list of actions. */
export function ActionMenu<T extends string>({
  label,
  actions,
  onSelect,
  hasBorder = false,
}: ActionMenuProps<T>) {
  return (
    <details
      className="relative shrink-0"
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) currentTarget.open = false;
      }}
    >
      <summary
        aria-label={label}
        title={label}
        className={cn(
          'flex list-none items-center justify-center rounded-md text-slate-700 hover:bg-slate-100',
          hasBorder ? 'border-line size-9 border' : 'size-8',
        )}
      >
        <Ellipsis size={18} />
      </summary>
      {/* Focusable, so a click inside does not count as leaving the menu */}
      <ul
        tabIndex={-1}
        className="border-line absolute right-0 z-10 mt-1 w-40 rounded-xl border bg-white p-1 shadow-lg"
      >
        {actions.map((action) => (
          <li key={action}>
            <button
              type="button"
              onClick={({ currentTarget }) => {
                currentTarget.closest('details')?.removeAttribute('open');
                onSelect(action);
              }}
              className="w-full rounded-md px-3 py-1.5 text-left hover:bg-slate-50"
            >
              {action}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
