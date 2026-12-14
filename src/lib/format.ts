import { dayOfMonth, dowOf, type Day } from './date.ts';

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

/** "Buongiorno" dalle 5:00 alle 17:59, "Buonasera" nel resto. */
export const greeting = (minute: number): string =>
  minute >= 5 * 60 && minute < 18 * 60 ? 'Buongiorno' : 'Buonasera';
