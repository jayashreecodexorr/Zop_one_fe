import { Ellipsis } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ActionMenuProps } from './ui.types';

const GAP = 4;

/** Shows the list above everything else, so a scrolling table cannot cut it off. */
const placeMenu = (details: HTMLDetailsElement) => {
  const menu = details.querySelector('ul');
  if (!menu) return;
  if (!details.open) {
    menu.hidePopover();
    return;
  }
  menu.showPopover();
  const { top, bottom, right } = details.getBoundingClientRect();
  const hasRoomBelow = bottom + GAP + menu.offsetHeight <= window.innerHeight;
  menu.style.top = `${String(hasRoomBelow ? bottom + GAP : Math.max(GAP, top - GAP - menu.offsetHeight))}px`;
  menu.style.left = `${String(Math.max(GAP, right - menu.offsetWidth))}px`;
  // The list does not move with the page
  const close = () => (details.open = false);
  window.addEventListener('scroll', close, { capture: true, once: true });
  window.addEventListener('resize', close, { once: true });
};

/** "..." button with a list of actions. */
export function ActionMenu<T extends string>({
  label,
  actions,
  onSelect,
  hasBorder = false,
}: ActionMenuProps<T>) {
  return (
    <details
      className="shrink-0"
      onToggle={({ currentTarget }) => placeMenu(currentTarget)}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) currentTarget.open = false;
      }}
    >
      <summary
        aria-label={label}
        title={label}
        className={cn(
          'flex list-none items-center justify-center rounded-md text-slate-700 hover:bg-slate-100',
          hasBorder ? 'border-line size-8.5 border bg-white' : 'size-8',
        )}
      >
        <Ellipsis size={18} />
      </summary>
      {/* Focusable, so a click inside does not count as leaving the menu */}
      <ul
        popover="manual"
        tabIndex={-1}
        className="border-line text-ink fixed inset-auto m-0 w-40 rounded-xl border bg-white p-1 shadow-lg"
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
