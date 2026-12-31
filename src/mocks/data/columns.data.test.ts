import { describe, expect, it } from 'vitest';
import { cleanSelection, COLUMNS, defaultKeysOf, isListKey } from './columns.data';

describe('columns of the demo', () => {
  it('keeps the order and drops unknown and repeated keys', () => {
    const keys = ['status', 'nope', 'source', 'status', 'customer'];
    expect(cleanSelection(COLUMNS.leads, keys)).toEqual(['status', 'source', 'customer']);
  });

  it('puts a missing required column first', () => {
    expect(cleanSelection(COLUMNS.leads, ['status'])).toEqual(['customer', 'status']);
  });

  it('shows every required column by default and uses a key once', () => {
    for (const list of Object.keys(COLUMNS).filter(isListKey)) {
      const keys = COLUMNS[list].map(({ key }) => key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(cleanSelection(COLUMNS[list], defaultKeysOf(COLUMNS[list]))).toEqual(
        defaultKeysOf(COLUMNS[list]),
      );
    }
  });
});
