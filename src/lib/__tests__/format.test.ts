import { describe, expect, it } from 'vitest';
import {
  euroInput,
  fmtDayLong,
  fmtDayNear,
  fmtDayShort,
  fmtDuration,
  fmtEuro,
  fmtMonth,
  fmtQty,
  greeting,
  numberInput,
  parseEuro,
  parseNumber,
} from '../format.ts';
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

  it('data breve', () => {
    expect(fmtDayShort('2026-12-04')).toBe('ven 4 dic');
    expect(fmtDayShort('2027-05-31')).toBe('lun 31 mag');
    expect(fmtMonth('2026-12')).toBe('Dicembre 2026');
  });

  it('data breve con l’anno solo se è lontana', () => {
    expect(fmtDayNear('2027-01-07', '2026-12-14')).toBe('gio 7 gen');
    expect(fmtDayNear('2027-12-14', '2026-12-14')).toBe('mar 14 dic 2027');
    expect(fmtDayNear('2025-12-14', '2026-12-14')).toBe('dom 14 dic 2025');
  });
});

describe('euro', () => {
  it('senza decimali, con il punto delle migliaia anche sotto 10.000', () => {
    expect(fmtEuro(1800)).toBe('1.800\u00a0€');
    expect(fmtEuro(12.5)).toBe('13\u00a0€');
    expect(fmtEuro(0)).toBe('0\u00a0€');
    expect(fmtEuro(1234567)).toBe('1.234.567\u00a0€');
  });

  it('un importo da correggere si rilegge uguale', () => {
    for (const n of [0, 600, 1800, 12.5, 0.05, 1234.56]) expect(parseEuro(euroInput(n))).toBe(n);
    expect(euroInput(12.5)).toBe('12,50');
  });

  it('legge gli importi come si scrivono', () => {
    const cases: [string, number | null][] = [
      ['25', 25],
      [' 12,50 ', 12.5],
      ['12.5', 12.5],
      ['1.800', 1800],
      ['€ 1.800,00', 1800],
      ['1.234.567 €', 1234567],
      ['0', 0],
      ['', null],
      ['venti', null],
      ['-5', null],
      ['1,2,3', null],
      ['12,345', null],
    ];
    for (const [text, value] of cases) expect(parseEuro(text), text).toBe(value);
  });
});

describe('quantità', () => {
  it('con i decimali che ha', () => {
    expect(fmtQty(1800)).toBe('1.800');
    expect(fmtQty(0.5)).toBe('0,5');
    expect(fmtQty(0.125)).toBe('0,125');
  });

  it('da correggere a mano si rilegge uguale', () => {
    for (const n of [0, 0.125, 0.5, 7.25, 800, 1800, 1234.567]) {
      expect(parseNumber(numberInput(n), 3)).toBe(n);
    }
  });

  it('legge i numeri come si scrivono', () => {
    const cases: [string, number | null][] = [
      ['0.125', 0.125],
      ['0,125', 0.125],
      ['1.500', 1500],
      ['1.5', 1.5],
      ['1.500,25', 1500.25],
      ['0,1234', null],
      ['800 g', null],
      ['', null],
    ];
    for (const [text, n] of cases) expect(parseNumber(text, 3), text).toBe(n);
  });
});

it('durata in minuti', () => {
  const durations = [5, 60, 95, 600, 10_000].map((m) => fmtDuration(m).replace(/\u00a0/g, ' '));
  expect(durations).toEqual(['5 min', '1 h', '1 h 35 min', '10 h', '166 h 40 min']);
});
