import { INPUT_MAX, TEXTAREA_MAX } from '../constants/validation.constants';
import type { InputKind, TextInput } from '../types/form.types';

/** On an input or textarea that keeps its text as typed, for example a password. */
export const KEEP_TEXT = { 'data-keep-text': true } as const;

const TEXT_TYPES = new Set(['text', 'search', 'tel', 'url', 'email', 'number']);

/** What may be typed in each kind of number field; other text only follows the rule of spaces. */
const ALLOWED = { digits: /\d/, decimal: /[\d.]/, tel: /[\d\s+().*#-]/ } as const;

/** No space at the start and never two in a row. New lines of a textarea stay. */
export const cleanSpaces = (value: string): string =>
  value.replace(/^\s+/, '').replace(/[^\S\n]{2,}/g, ' ');

/** The text without what its kind does not allow: "$1,200.50" is 1200 as digits. */
export const cleanText = (value: string, kind: InputKind): string => {
  // Cut, not joined: 1200.50 must never become 120050
  if (kind === 'digits') return value.replace(/\..*$/s, '').replace(/\D/g, '');
  if (kind === 'decimal') {
    const [whole = '', ...rest] = value.replace(/[^\d.]/g, '').split('.');
    return rest.length ? `${whole}.${rest.join('')}` : whole;
  }
  return cleanSpaces(kind === 'tel' ? value.replace(/[^\d\s+().*#-]/g, '') : value);
};

const kindOf = (target: TextInput): InputKind => {
  if (target.inputMode === 'numeric') return 'digits';
  if (target.inputMode === 'decimal' || target.type === 'number') return 'decimal';
  return target.type === 'tel' ? 'tel' : 'text';
};

const maxOf = (target: TextInput): number => {
  if (target instanceof HTMLTextAreaElement) return TEXTAREA_MAX;
  const kind = kindOf(target);
  return kind === 'digits' || kind === 'decimal'
    ? INPUT_MAX.number
    : (Object.entries(INPUT_MAX).find(([type]) => type === target.type)?.[1] ?? INPUT_MAX.text);
};

const isTextInput = (target: EventTarget | null): target is TextInput =>
  (target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && TEXT_TYPES.has(target.type))) &&
  !target.hasAttribute('data-keep-text');

/** The browser itself then stops at the limit; a field with its own `maxLength` keeps it. */
const limitLength = (target: EventTarget | null) => {
  if (isTextInput(target) && target.maxLength < 0) target.maxLength = maxOf(target);
};

/** A character that is not allowed is not typed at all, so the text and the cursor do not jump. */
const blockCharacter = (event: InputEvent) => {
  const { target, data } = event;
  if (event.isComposing || !data || !isTextInput(target)) return;
  const kind = kindOf(target);
  // Pasted text is cleaned after it is in, but a number field would read 1e5 or -5 as a number
  if (data.length > 1) {
    if (target.type === 'number' && /[^\d.,\s$]/.test(data)) event.preventDefault();
    return;
  }
  const start = target.selectionStart ?? target.value.length;
  const before = target.value.slice(0, start);
  const after = target.value.slice(target.selectionEnd ?? start);
  const isForbidden = kind !== 'text' && !ALLOWED[kind].test(data);
  const isSecondPoint = data === '.' && kind === 'decimal' && (before + after).includes('.');
  // The browser hides the cursor of an email field; an email has no spaces anyway
  const isExtraSpace =
    !data.trim() &&
    (target.type === 'email' || cleanSpaces(before + data + after) === cleanSpaces(before + after));
  if (isForbidden || isSecondPoint || isExtraSpace) event.preventDefault();
};

/** Pasted, dropped or deleted text can still break a rule: it is cleaned before React reads it. */
const cleanInput = (target: TextInput): boolean => {
  const { value, selectionStart } = target;
  const kind = kindOf(target);
  const text = cleanText(value, kind);
  // Browsers ignore maxLength on a number field
  const cleaned = target.type === 'number' ? text.slice(0, INPUT_MAX.number) : text;
  if (cleaned === value) return false;
  const cursor = selectionStart === null ? null : cleanText(value.slice(0, selectionStart), kind);
  // React replaces `value` on the element and would miss the change; this is the browser's own setter
  const prototype =
    target instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(target, cleaned);
  if (cursor !== null) target.setSelectionRange(cursor.length, cursor.length);
  return true;
};

const onFocus = ({ target }: Event) => limitLength(target);

const onInput = (event: Event) => {
  // Text of a phone keyboard or of another alphabet is still being composed: see onComposed
  if (event instanceof InputEvent && event.isComposing) return;
  if (isTextInput(event.target)) cleanInput(event.target);
};

const onComposed = ({ target }: Event) => {
  if (isTextInput(target) && cleanInput(target)) {
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }
};

/** Every input and textarea of the app follows the rules, new ones too. Returns the clean-up. */
export const watchInputs = (): (() => void) => {
  // A field with autoFocus can have the focus already
  limitLength(document.activeElement);
  // On the window and on the way down, so it runs before React
  window.addEventListener('focusin', onFocus, true);
  window.addEventListener('beforeinput', blockCharacter, true);
  window.addEventListener('input', onInput, true);
  window.addEventListener('compositionend', onComposed, true);
  return () => {
    window.removeEventListener('focusin', onFocus, true);
    window.removeEventListener('beforeinput', blockCharacter, true);
    window.removeEventListener('input', onInput, true);
    window.removeEventListener('compositionend', onComposed, true);
  };
};
