import { describe, expect, it } from 'vitest';
import { searchOptions } from './search-options';

const SOURCES = [
  { value: 'website', label: 'Website' },
  { value: 'walk_in', label: 'Walk-in' },
  { value: 'radio_ad', label: 'Radio Ad' },
];
const labelsOf = (text: string, canAdd = true) =>
  searchOptions(SOURCES, text, canAdd).map(({ label }) => label);

describe('searchOptions', () => {
  it('shows every option while nothing is typed', () => {
    expect(labelsOf('')).toEqual(['Website', 'Walk-in', 'Radio Ad']);
  });

  it('offers no second entry for the same name in other letters, spaces or dashes', () => {
    for (const text of ['Walk in', 'walk-in', 'WALK  IN', 'walkin'])
      expect(labelsOf(text)).toEqual(['Walk-in']);
  });

  it('puts names that start with the text first and lets a new one be added', () => {
    expect(labelsOf('w')).toEqual(['Website', 'Walk-in', 'Add "w"']);
    expect(labelsOf(' Trade show ')).toEqual(['Add "Trade show"']);
  });

  it('asks about a saved name that is close to a typing mistake', () => {
    expect(labelsOf('Wlak in')).toEqual(['Did you mean "Walk-in"?', 'Add "Wlak in"']);
    expect(searchOptions(SOURCES, 'Wlak in', true)[0]?.value).toBe('walk_in');
  });

  it('does not guess for short or different names', () => {
    expect(labelsOf('TV')).toEqual(['Add "TV"']);
    expect(labelsOf('Video')).toEqual(['Add "Video"']);
  });

  it('adds nothing when it may not, or when the text has no letter or digit', () => {
    expect(labelsOf('Trade show', false)).toEqual([]);
    expect(labelsOf('--')).toEqual([]);
  });
});
