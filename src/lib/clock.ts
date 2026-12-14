import { formatInTimeZone } from 'date-fns-tz';
import { toMin, type Day } from './date.ts';

const TZ = 'Europe/Rome';

/** Istante corrente già convertito in Europe/Rome. */
export interface Now {
  day: Day;
  /** minuti dalla mezzanotte, ora locale di Roma */
  minute: number;
  /** epoch ms */
  ts: number;
}

/** Converte un istante nel giorno e nel minuto di Europe/Rome. */
export function nowIn(date: Date, tz: string = TZ): Now {
  return {
    day: formatInTimeZone(date, tz, 'yyyy-MM-dd'),
    minute: toMin(formatInTimeZone(date, tz, 'HH:mm')),
    ts: date.getTime(),
  };
}
