import { describe, expect, it } from 'vitest';
import { cleanSpaces, cleanText } from './input-rules';

describe('cleanSpaces', () => {
  it('removes spaces at the start', () => {
    expect(cleanSpaces('   John')).toBe('John');
    expect(cleanSpaces('  ')).toBe('');
  });

  it('keeps one space between words', () => {
    expect(cleanSpaces('John   Smith ')).toBe('John Smith ');
  });

  it('keeps the new lines of a textarea', () => {
    expect(cleanSpaces('One\n\nTwo  three')).toBe('One\n\nTwo three');
  });
});

describe('cleanText', () => {
  it('keeps only digits and cuts the cents', () => {
    expect(cleanText('$1,200.50', 'digits')).toBe('1200');
    expect(cleanText('12abc3', 'digits')).toBe('123');
  });

  it('keeps one decimal point', () => {
    expect(cleanText('7.4.9%', 'decimal')).toBe('7.49');
  });

  it('keeps the signs of a phone number', () => {
    expect(cleanText('+1 (416) 555-0100 ext', 'tel')).toBe('+1 (416) 555-0100 ');
  });
});
