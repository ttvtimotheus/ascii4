import { describe, it, expect } from 'vitest';
import { getCharset, CHARSETS } from './charset';

describe('charset', () => {
  it('returns preset charset', () => {
    expect(getCharset('standard')).toBe(CHARSETS.standard);
    expect(getCharset('minimal')).toBe(CHARSETS.minimal);
  });

  it('returns custom charset string', () => {
    expect(getCharset('abc')).toBe('abc');
  });
});
