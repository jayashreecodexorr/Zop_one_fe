import { Check, Plus } from 'lucide-react';
import { useEffect } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type { DropdownListProps } from './dropdown.types';
import { StatusDot } from './status-dot';

const GAP = 4;

/** Below the field, or above it when there is no room below; never outside the window. */
const place = (list: HTMLElement, anchor: HTMLElement) => {
  const rect = anchor.getBoundingClientRect();
  list.style.minWidth = `${rect.width}px`;
  const { offsetHeight: height, offsetWidth: width } = list;
  const below = window.innerHeight - rect.bottom - GAP;
  const top = below < height && rect.top > below ? rect.top - height - GAP : rect.bottom + GAP;
  list.style.top = `${Math.max(GAP, top)}px`;
  list.style.left = `${Math.max(GAP, Math.min(rect.left, window.innerWidth - width - GAP))}px`;
  list.dataset.placed = '';
};

/**
 * The options of every select and combobox. It opens in the top layer, so no scroll box or dialog
 * cuts it off, and closes when the page scrolls.
 */
export function DropdownList({
  id,
  optionId,
  anchorRef,
  listRef,
  mode,
  options,
  value,
  values = [value],
  isOpen,
  activeIndex,
  onPick,
  onOpenChange,
}: DropdownListProps) {
  useEffect(() => {
    const list = listRef.current;
    if (!isOpen || !list) return;
    const close = ({ target }: Event) => {
      if (!(target instanceof Node && list.contains(target))) list.hidePopover();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [isOpen, listRef]);

  // The field grows when one more is chosen
  useEffect(() => {
    if (isOpen && listRef.current && anchorRef.current) place(listRef.current, anchorRef.current);
  }, [values.length, isOpen, listRef, anchorRef]);

  useEffect(() => {
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, listRef]);

  return (
    <ul
      ref={listRef}
      id={id}
      popover={mode}
      role="listbox"
      onMouseDown={(event) => event.preventDefault()}
      onToggle={(event) => {
        const list = event.currentTarget;
        const isNowOpen = event.newState === 'open';
        if (isNowOpen && anchorRef.current) place(list, anchorRef.current);
        else delete list.dataset.placed;
        onOpenChange(isNowOpen);
      }}
      className="border-line m-0 max-h-64 max-w-[calc(100vw-8px)] overflow-y-auto rounded-xl border bg-white p-1 text-compact opacity-0 shadow-lg data-placed:opacity-100 [inset:auto]"
    >
      {options.length === 0 && <li className="text-muted px-3 py-1.5">{COMMON_TEXT.NO_RESULTS}</li>}
      {options.map((option, index) => {
        const isSelected = !option.isNew && values.includes(option.value);
        return (
          <li
            key={`${option.value}-${index}`}
            id={optionId(index)}
            role="option"
            aria-selected={isSelected}
            onClick={() => onPick(option)}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 whitespace-nowrap',
              index === activeIndex && 'bg-slate-100',
              isSelected && 'text-primary font-semibold',
              option.isNew && 'text-primary',
            )}
          >
            {option.isNew && <Plus size={14} />}
            {option.dot && <StatusDot dot={option.dot} />}
            <span className="flex-1">{option.label}</span>
            {isSelected && <Check size={14} />}
          </li>
        );
      })}
    </ul>
  );
}
