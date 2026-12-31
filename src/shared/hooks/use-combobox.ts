import type { KeyboardEvent } from 'react';
import type { DropdownOption } from '../components/ui/dropdown.types';
import { useDropdown } from './use-dropdown';

/** A text box with the shared option list: the keys, and the props of the box and of its list. */
export function useCombobox(
  items: readonly DropdownOption[],
  onPick: (option: DropdownOption) => void,
  /** Several choices: the list stays open after each one. */
  isMulti = false,
) {
  const {
    listId,
    optionId,
    anchorRef,
    listRef,
    isOpen,
    setIsOpen,
    activeIndex,
    setActiveIndex,
    open,
    close,
    handleArrows,
  } = useDropdown<HTMLDivElement>(items.length);

  const pick = (option: DropdownOption) => {
    if (!isMulti) close();
    onPick(option);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (handleArrows(event) || !isOpen) return;
    const option = items[activeIndex];
    if (event.key === 'Enter' && option) {
      // Picks the option instead of sending the form
      event.preventDefault();
      pick(option);
    } else if (event.key === 'Escape') {
      // Closes only the list, not the dialog around it
      event.preventDefault();
      close();
    }
  };

  return {
    anchorRef,
    open,
    close,
    setActiveIndex,
    inputProps: {
      role: 'combobox',
      autoComplete: 'off',
      'aria-expanded': isOpen,
      'aria-controls': listId,
      'aria-autocomplete': 'list',
      'aria-activedescendant': isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined,
      onFocus: open,
      onClick: open,
      onKeyDown: handleKeyDown,
    } as const,
    listProps: {
      id: listId,
      optionId,
      anchorRef,
      listRef,
      mode: 'manual',
      options: items,
      isOpen,
      activeIndex,
      onPick: pick,
      onOpenChange: setIsOpen,
    } as const,
  };
}
