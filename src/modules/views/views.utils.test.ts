import { describe, expect, it } from 'vitest';
import type { TableColumn } from '@/shared/types/table-column.types';
import {
  cleanCustomValue,
  customValueText,
  defaultKeysOf,
  isSameOrder,
  shownColumnsOf,
} from './views.utils';

const column = (key: string): TableColumn => ({
  key,
  label: key,
  type: 'text',
  sortable: false,
  is_required: false,
  is_default: true,
  is_custom: false,
});

describe('shownColumnsOf', () => {
  it('follows the order of the user and leaves out unknown keys', () => {
    const available = [column('name'), column('status'), column('owner')];
    const shown = shownColumnsOf({ available, selected: ['owner', 'gone', 'name'] });
    expect(shown.map(({ key }) => key)).toEqual(['owner', 'name']);
  });
});

describe('defaultKeysOf', () => {
  it('takes the required and the default columns in their own order', () => {
    const available = [
      { ...column('name'), is_required: true, is_default: false },
      column('status'),
      { ...column('budget'), is_default: false },
    ];
    expect(defaultKeysOf(available)).toEqual(['name', 'status']);
  });
});

describe('cleanCustomValue', () => {
  it('keeps only a real number in a number column and trims a text', () => {
    expect(cleanCustomValue('money', '1200.50')).toBe('1200.5');
    expect(customValueText('money', '1200.5')).toContain('1,200.50');
    expect(cleanCustomValue('number', '.')).toBe('');
    expect(cleanCustomValue('text', ' Aviva ')).toBe('Aviva');
  });
});

describe('isSameOrder', () => {
  it('compares the order too', () => {
    expect(isSameOrder(['a', 'b'], ['a', 'b'])).toBe(true);
    expect(isSameOrder(['a', 'b'], ['b', 'a'])).toBe(false);
    expect(isSameOrder(['a'], ['a', 'b'])).toBe(false);
  });
});
