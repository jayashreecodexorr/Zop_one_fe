import type { DropdownOption } from '../components/ui/dropdown.types';
import { COMMON_TEXT } from '../constants/text.constants';
import type { SelectOption } from '../types/common.types';

/** One wrong letter is allowed for every three, and never more than two. */
const LETTERS_PER_MISTAKE = 3;
const MISTAKES_MAX = 2;

/** Only the letters and digits, as the backend compares names: "Walk in" and "WALK-IN" are one. */
const keyOf = (text: string): string =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

/** How many letters must be added, removed or replaced to make one text the other. */
const distanceOf = (first: string, second: string): number => {
  let row = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (const [at, letter] of [...first].entries()) {
    const next = [at + 1];
    for (const [index, above] of row.slice(1).entries()) {
      const replaced = (row[index] ?? 0) + Number(second[index] !== letter);
      next.push(Math.min(above + 1, (next[index] ?? 0) + 1, replaced));
    }
    row = next;
  }
  return row.at(-1) ?? 0;
};

/** The option that was probably meant by a text with a typing mistake. */
const similarTo = (
  options: readonly SelectOption<string>[],
  key: string,
): SelectOption<string> | undefined => {
  const limit = Math.min(MISTAKES_MAX, Math.floor(key.length / LETTERS_PER_MISTAKE));
  return options
    .map((option) => ({ option, distance: distanceOf(key, keyOf(option.label)) }))
    .filter(({ distance }) => distance <= limit)
    .sort((first, second) => first.distance - second.distance)[0]?.option;
};

/**
 * The rows of a list you can type in: what matches, names that start with the text first. With
 * `canAdd` a text that is not in the list yet can be added; a saved name close to it is offered
 * before, so one source is not saved twice because of a typing mistake.
 */
export const searchOptions = (
  options: readonly SelectOption<string>[],
  text: string,
  canAdd = false,
): DropdownOption[] => {
  const key = keyOf(text);
  if (!key) return text.trim() ? [] : [...options];
  const matches = options
    .filter(({ label }) => keyOf(label).includes(key))
    .sort(
      (first, second) =>
        Number(!keyOf(first.label).startsWith(key)) - Number(!keyOf(second.label).startsWith(key)),
    );
  if (!canAdd || matches.some(({ label }) => keyOf(label) === key)) return matches;
  const similar = similarTo(options, key);
  const name = text.trim();
  return [
    ...matches,
    ...(similar && !matches.includes(similar)
      ? [{ value: similar.value, label: `${COMMON_TEXT.DID_YOU_MEAN} "${similar.label}"?` }]
      : []),
    { value: name, label: `${COMMON_TEXT.ADD} "${name}"`, isNew: true },
  ];
};
