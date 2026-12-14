import { describe, expect, it } from 'vitest';
import { fmtDayLong, greeting } from '../format.ts';
import { toMin } from '../date.ts';

describe('testi', () => {
  it('data per esteso', () => {
    expect(fmtDayLong('2026-12-14')).toBe('Lunedì 14 dicembre 2026');
    expect(fmtDayLong('2027-08-01')).toBe('Domenica 1 agosto 2027');
  });

  it('saluto: Buongiorno dalle 5:00 alle 17:59', () => {
    expect(greeting(toMin('04:59'))).toBe('Buonasera');
    expect(greeting(toMin('05:00'))).toBe('Buongiorno');
    expect(greeting(toMin('17:59'))).toBe('Buongiorno');
    expect(greeting(toMin('18:00'))).toBe('Buonasera');
    expect(greeting(toMin('00:00'))).toBe('Buonasera');
  });
});
