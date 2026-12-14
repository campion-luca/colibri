import { dayOfMonth, dowOf, type Day, type Month } from './date.ts';

const MONTHS = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
] as const;

const WEEKDAYS = [
  'lunedì',
  'martedì',
  'mercoledì',
  'giovedì',
  'venerdì',
  'sabato',
  'domenica',
] as const;

/** "Lunedì 14 dicembre 2026" */
export function fmtDayLong(day: Day): string {
  const weekday = WEEKDAYS[dowOf(day) - 1] ?? '';
  const month = MONTHS[Number(day.slice(5, 7)) - 1] ?? '';
  const text = `${weekday} ${dayOfMonth(day)} ${month} ${day.slice(0, 4)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "ven 4 dic" */
export function fmtDayShort(day: Day): string {
  const weekday = WEEKDAYS[dowOf(day) - 1] ?? '';
  const month = MONTHS[Number(day.slice(5, 7)) - 1] ?? '';
  return `${weekday.slice(0, 3)} ${dayOfMonth(day)} ${month.slice(0, 3)}`;
}

/** "Dicembre 2026" */
export function fmtMonth(month: Month): string {
  const name = MONTHS[Number(month.slice(5, 7)) - 1] ?? '';
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

// in italiano il punto delle migliaia di solito parte da 10.000: qui lo vogliamo sempre
const EURO = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });

/** "1.800 €": senza decimali, con lo spazio che non va a capo. */
export const fmtEuro = (amount: number): string => `${EURO.format(amount)}\u00a0€`;

/**
 * Importo scritto a mano: "25", "12,50", "1.800", "€ 1.800,00", "12.5".
 * `null` se non è un importo. Il punto seguito da tre cifre è quello delle migliaia.
 */
export function parseEuro(text: string): number | null {
  let t = text.replace(/[\s€]/g, '');
  if (t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  }
  return /^\d{1,8}(\.\d{1,2})?$/.test(t) ? Number(t) : null;
}

/** Importo da correggere a mano: "1800", "12,50". Riletto da `parseEuro` torna uguale. */
export const euroInput = (amount: number): string =>
  Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace('.', ',');

/** "Buongiorno" dalle 5:00 alle 17:59, "Buonasera" nel resto. */
export const greeting = (minute: number): string =>
  minute >= 5 * 60 && minute < 18 * 60 ? 'Buongiorno' : 'Buonasera';
