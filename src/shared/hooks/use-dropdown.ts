import { useId, useRef, useState, type KeyboardEvent } from 'react';

const STEPS: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

/** Open state, active option and keyboard moves of a dropdown list. */
export function useDropdown<A extends HTMLElement>(count: number) {
  const id = useId();
  const anchorRef = useRef<A>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const isShown = () => listRef.current?.matches(':popover-open') ?? false;
  const open = () => {
    if (!isShown()) listRef.current?.showPopover();
  };
  const close = () => {
    if (isShown()) listRef.current?.hidePopover();
  };

  /** Handles the arrow keys; returns false for every other key. */
  const handleArrows = (event: KeyboardEvent): boolean => {
    const step = STEPS[event.key];
    if (step === undefined) return false;
    event.preventDefault();
    open();
    if (count > 0)
      setActiveIndex((index) => (Math.max(index, step > 0 ? -1 : 0) + step + count) % count);
    return true;
  };

  return {
    listId: `${id}list`,
    optionId: (index: number) => `${id}option-${index}`,
    anchorRef,
    listRef,
    isOpen,
    setIsOpen,
    activeIndex,
    setActiveIndex,
    open,
    close,
    handleArrows,
  };
}
