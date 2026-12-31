import type { LucideIcon } from 'lucide-react';
import type Link from 'next/link';
import type {
  ButtonHTMLAttributes,
  ComponentProps,
  DialogHTMLAttributes,
  InputHTMLAttributes,
  MouseEventHandler,
  ReactNode,
  SubmitEventHandler,
  TextareaHTMLAttributes,
} from 'react';
import type { Channel, SelectOption, Tone } from '../../types/common.types';
import type { PageInfo } from '../../types/pagination.types';

export type ClassValue = string | false | null | undefined;

interface ButtonLook {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'dark';
  size?: 'sm' | 'md';
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonLook {}

export interface ButtonLinkProps extends ComponentProps<typeof Link>, ButtonLook {}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  /** Red number, for example of new notifications. */
  count?: number;
  iconSize?: number;
  isActive?: boolean;
}

export interface TypingDotsProps {
  /** Read out by a screen reader, for example "Sending request". */
  label: string;
}

export interface StatusDotProps {
  /** Its colour, from status-colors.constants.ts. */
  dot: string;
}

export interface BadgeProps {
  tone: Tone;
  /** Coloured dot before the text, for a status. */
  dot?: string;
  icon?: LucideIcon;
  children: ReactNode;
}

export interface ActionMenuProps<T extends string> {
  label: string;
  actions: readonly T[];
  onSelect: (action: T) => void;
  hasBorder?: boolean;
}

export interface AvatarProps {
  name: string;
  /** Image, for example a dealership logo; null or missing shows the initials. */
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isSolid?: boolean;
}

export interface CardProps {
  title?: string;
  /** Shown before the title. */
  icon?: LucideIcon;
  action?: ReactNode;
  padding?: 'none' | 'sm' | 'md';
  className?: string;
  children: ReactNode;
}

interface TabItem<T extends string> extends SelectOption<T> {
  count?: number;
  icon?: ReactNode;
  /** Shows only the icon; the label is for screen readers. */
  isIconOnly?: boolean;
}

export interface TabsProps<T extends string> {
  label: string;
  items: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'underline' | 'boxed' | 'compact' | 'chips' | 'pills';
}

export interface TableHeader<K extends string> {
  label: string;
  /** Makes the column sortable. */
  sortKey?: K;
  className?: string;
}

export interface SortIconProps {
  direction: 'ascending' | 'descending' | 'none';
}

export interface TableProps<K extends string> {
  headers: readonly TableHeader<K>[];
  /** Extra first column header, for example a checkbox. */
  leadingHeader?: ReactNode;
  sort: K | `-${K}` | undefined;
  onSort: (key: K) => void;
  /** Inside a card: no border of its own, and it fills the card's height. */
  isFlush?: boolean;
  children: ReactNode;
}

export interface SelectProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  isPlain?: boolean;
}

/** A select of a form, with its label above it. */
export interface SelectFieldProps<T extends string> extends FieldLayout {
  label: string;
  options: readonly SelectOption<T>[];
  /** Empty shows the placeholder. */
  value: T | '';
  onChange: (value: T | '') => void;
  /** First row of the list; picking it, or the cross, empties the field. */
  placeholder?: string;
}

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export interface FilterSelectProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  /** Undefined means "no filter". */
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  className?: string;
  icon?: LucideIcon;
  isPlain?: boolean;
}

export interface SelectBoxProps {
  label: string;
  options: readonly SelectOption<string>[];
  value: string;
  onChange: (value: string) => void;
  /** Shows a cross that clears the value. */
  onClear?: () => void;
  placeholder?: string;
  className?: string;
  /** Shows only this icon; a click opens the options. */
  icon?: LucideIcon | undefined;
  /** Small and without a border. */
  isPlain?: boolean | undefined;
}

interface FieldLayout {
  /** Label on the left of the field, as in a record form. */
  isInline?: boolean;
  /** Adds a red star to the label. */
  isRequired?: boolean;
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement>, FieldLayout {
  label: string;
  error?: string | undefined;
}

export interface SearchInputProps extends ComponentProps<'input'> {
  label: string;
}

export interface ModalProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'onClose'> {
  label: string;
  onClose: () => void;
}

export interface DialogProps {
  title: string;
  /** One line under the title. */
  subtitle?: string;
  /** The dialog cannot be closed, for example while the API runs. */
  isLocked?: boolean;
  /** Shown before the title, for example a logo. */
  leading?: ReactNode;
  onClose: () => void;
  /** Shows an arrow before the title, for a dialog opened from another one. */
  onBack?: (() => void) | undefined;
  /**
   * `lg` for a form with fields in two columns, `xl` and `2xl` for a settings editor with two panes,
   * `drawer` slides in from the right.
   */
  size?: 'md' | 'lg' | 'xl' | '2xl' | 'drawer';
  children: ReactNode;
}

export interface FormProps {
  submitLabel: string;
  /** While the API runs: the button says so ("Saving...") and nothing can be pressed or closed. */
  isBusy: boolean;
  /** The error of the API; errors of single fields are shown by the fields. */
  error: { message?: string } | undefined;
  /** Something needed is still missing. */
  isDisabled?: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  /** Adds a cancel button. */
  onCancel?: () => void;
  /** Another button of a dialog, between Cancel and the submit button. */
  extraAction?: { label: string; onClick: MouseEventHandler<HTMLButtonElement> };
  children: ReactNode;
}

export interface FormDialogProps extends Omit<FormProps, 'onCancel'> {
  title: string;
  onClose: () => void;
  size?: DialogProps['size'];
  leading?: DialogProps['leading'];
}

export interface PageProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  isFitted?: boolean;
  isFilled?: boolean;
  children: ReactNode;
}

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tone: Tone;
}

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
}

export interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export interface PaginationProps {
  /** The page info of the list response. */ list: PageInfo;
  /** What is counted, for example "leads". */
  unit: string;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  /** Shows "Rows per page" (`pageSizes`, 10 to 100 by default); without it the size is fixed. */
  onLimitChange?: (limit: number) => void;
  pageSizes?: readonly string[];
}

export interface SkeletonProps {
  className?: string;
}

export interface ChannelIconProps {
  channel: Channel;
  size?: number;
}

export interface SwitchProps {
  label: string;
  isOn: boolean;
  isDisabled?: boolean;
  onChange: (isOn: boolean) => void;
}

export interface LogoProps {
  /** Shows the letter mark without the name. */
  isMarkOnly?: boolean;
  /** `light` has white text for dark backgrounds, `dark` has dark text for light ones. */
  tone: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface ProgressBarProps {
  value: number;
  max: number;
  /** Color of the filled part. */
  tone?: 'primary' | 'success' | 'warning' | 'danger';
}
