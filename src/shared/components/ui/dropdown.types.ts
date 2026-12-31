import type { RefObject } from 'react';
import type { SelectOption } from '../../types/common.types';

export interface DropdownOption {
  value: string;
  label: string;
  /** Class of the coloured dot before the label. */
  dot?: string | undefined;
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
  /** The chosen ones of a list with several choices, in place of `value`. */
  values?: readonly string[];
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

export interface SearchSelectProps {
  label: string;
  options: readonly SelectOption<string>[];
  /** Empty shows the placeholder. */
  value: string;
  onChange: (value: string) => void;
  /** Saves a new name and answers its value, or undefined when it could not be saved. */
  onAdd?: (name: string) => Promise<string | undefined>;
  /** Adds a cross that empties the field. */
  placeholder?: string;
  error?: string | undefined;
  /** Height and corners of the box. */
  className?: string;
}

export interface SearchSelectFieldProps extends Omit<SearchSelectProps, 'className'> {
  /** Adds a red star to the label. */
  isRequired?: boolean;
}
