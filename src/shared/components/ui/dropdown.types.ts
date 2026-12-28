import type { RefObject } from 'react';

export interface DropdownOption {
  value: string;
  label: string;
  /** The "Add …" row of a combobox. */
  isNew?: boolean;
}

export interface DropdownListProps {
  id: string;
  optionId: (index: number) => string;
  anchorRef: RefObject<HTMLElement | null>;
  listRef: RefObject<HTMLUListElement | null>;
  /** `auto` closes by itself on an outside click or Escape; `manual` is closed by the field. */
  mode: 'auto' | 'manual';
  options: readonly DropdownOption[];
  value: string;
  isOpen: boolean;
  activeIndex: number;
  onPick: (option: DropdownOption) => void;
  onOpenChange: (isOpen: boolean) => void;
}

export interface ComboboxProps {
  label: string;
  value: string;
  options: readonly string[];
  error?: string | undefined;
  hint?: string;
  /** Adds a red star to the label. */
  isRequired?: boolean;
  onChange: (value: string) => void;
}
