import type { Day } from '../../lib/date.ts';
import { fmtDayLong } from '../../lib/format.ts';
import type { DayItem } from './logic.ts';
import { Mark } from './Mark.tsx';

/** L'elenco del giorno scelto, impegni iPhone in cima. */
export function DayPanel({ day, items }: { day: Day; items: DayItem[] }) {
  return (
    <section aria-live="polite" className="min-w-0">
      <h3 className="border-b border-line pb-2 text-[15px] font-semibold">{fmtDayLong(day)}</h3>
      {items.length ? (
        <ul className="divide-y divide-line">
          {items.map((x) => (
            <li key={x.key} className="flex gap-3 py-2.5">
              <span className="grid h-6 w-2.5 flex-none place-items-center">
                <Mark shape={x.shape} color={x.color} />
              </span>
              <div className="min-w-0">
                <p className="wrap-anywhere">{x.title}</p>
                <p className="text-sm wrap-anywhere text-ink-2 num">{x.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pt-2.5 text-ink-2">Niente in programma.</p>
      )}
    </section>
  );
}
