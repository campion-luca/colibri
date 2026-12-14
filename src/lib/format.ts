import { dayOfMonth, diffDays, dowOf, type Day, type Month } from './date.ts';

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

/** Come sopra, con l'anno se la data è lontana: "mar 14 dic 2027" non è fra poco. */
export const fmtDayNear = (day: Day, today: Day): string =>
  Math.abs(diffDays(today, day)) > 180
    ? `${fmtDayShort(day)} ${day.slice(0, 4)}`
    : fmtDayShort(day);

/** "Dicembre 2026" */
export function fmtMonth(month: Month): string {
  const name = MONTHS[Number(month.slice(5, 7)) - 1] ?? '';
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

// in italiano il punto delle migliaia di solito parte da 10.000: qui lo vogliamo sempre
const EURO = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });

/** "1.800 €": senza decimali, con lo spazio che non va a capo. */
export const fmtEuro = (amount: number): string => `${EURO.format(amount)}\u00a0€`;

const QTY = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 3, useGrouping: 'always' });

/** "1.800", "0,5": quantità con i decimali che ha. */
export const fmtQty = (quantity: number): string => QTY.format(quantity);

/**
 * Numero scritto a mano, con al massimo `decimals` decimali: "25", "12,50", "1.800", "12.5".
 * `null` se non è un numero. Il punto seguito da tre cifre è quello delle migliaia,
 * tranne in "0.125".
 */
export function parseNumber(text: string, decimals: number): number | null {
  let t = text.replace(/\s/g, '');
  if (t.includes(',') || /^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  }
  const parts = /^\d{1,8}(?:\.(\d+))?$/.exec(t);
  return parts && (parts[1] ?? '').length <= decimals ? Number(t) : null;
}

/** Numero da correggere a mano: "1800", "0,5". Riletto da `parseNumber` torna uguale. */
export const numberInput = (n: number): string => String(n).replace('.', ',');

/** Importo scritto a mano, anche con il simbolo: "€ 1.800,00". `null` se non è un importo. */
export const parseEuro = (text: string): number | null => parseNumber(text.replace('€', ''), 2);

/** Importo da correggere a mano: "1800", "12,50". Riletto da `parseEuro` torna uguale. */
export const euroInput = (amount: number): string =>
  Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace('.', ',');

/** "9:30", dai minuti dalla mezzanotte. */
export const fmtTime = (minute: number): string =>
  `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`;

/** "12 min", "1 h 35 min", "2 h": una durata in minuti. */
export function fmtDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const min = minutes % 60;
  if (!h) return `${min}\u00a0min`;
  return min ? `${fmtQty(h)}\u00a0h ${min}\u00a0min` : `${fmtQty(h)}\u00a0h`;
}

/** "Buongiorno" dalle 5:00 alle 17:59, "Buonasera" nel resto. */
export const greeting = (minute: number): string =>
  minute >= 5 * 60 && minute < 18 * 60 ? 'Buongiorno' : 'Buonasera';
