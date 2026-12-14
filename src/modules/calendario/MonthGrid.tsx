import { dayOfMonth, daysOf, dowOf, type Day } from '../../lib/date.ts';
import { fmtDayLong } from '../../lib/format.ts';
import type { DayItem } from './logic.ts';
import { Mark } from './Mark.tsx';
import type { Calendar } from './useCalendar.ts';

const WEEK = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const MAX_MARKS = 4;
const MAX_TITLES = 3;

/**
 * Il mese: un pulsante per giorno con i suoi simboli. Con `titles`, su schermi larghi le
 * celle sono più alte e mostrano anche le prime voci scritte.
 */
export function MonthGrid({
  calendar: { today, selected, month, selectDay },
  items,
  titles = false,
}: {
  calendar: Calendar;
  items: Map<Day, DayItem[]>;
  titles?: boolean;
}) {
  return (
    <div>
      <div
        aria-hidden="true"
        className={`mb-1 grid grid-cols-7 text-center text-xs text-ink-2 ${
          titles ? 'lg:text-left lg:*:pl-2.5' : ''
        }`}
      >
        {WEEK.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {daysOf(month).map((day, i) => (
          <DayCell
            key={day}
            day={day}
            items={items.get(day) ?? []}
            column={i === 0 ? dowOf(day) : undefined}
            isToday={day === today}
            isSelected={day === selected}
            titles={titles}
            onSelect={selectDay}
          />
        ))}
      </div>
    </div>
  );
}

function DayCell({
  day,
  items,
  column,
  isToday,
  isSelected,
  titles,
  onSelect,
}: {
  day: Day;
  items: DayItem[];
  /** colonna del primo del mese; gli altri giorni seguono */
  column: number | undefined;
  isToday: boolean;
  isSelected: boolean;
  titles: boolean;
  onSelect: (day: Day) => void;
}) {
  const more = items.length - MAX_MARKS;
  const contents = items.length ? items.map((x) => x.title).join(', ') : 'niente in programma';
  return (
    <button
      type="button"
      aria-label={`${fmtDayLong(day)}: ${contents}`}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      className={`flex min-h-14 min-w-0 flex-col items-center gap-1 border-t border-line px-0.5 py-1.5 -outline-offset-2 ${
        titles ? 'lg:min-h-29 lg:items-start lg:px-1.5' : ''
      } ${isSelected ? 'bg-selected' : ''}`}
      style={{ gridColumnStart: column }}
      onClick={() => {
        onSelect(day);
      }}
    >
      <span
        className={`grid size-7 flex-none place-items-center rounded-full text-sm num ${
          isToday ? 'border-[1.5px] border-ink font-semibold' : ''
        }`}
      >
        {dayOfMonth(day)}
      </span>
      <span className="flex min-h-[11px] max-w-full flex-wrap items-center justify-center gap-[3px]">
        {items.slice(0, MAX_MARKS).map((x) => (
          <Mark key={x.key} shape={x.shape} color={x.color} />
        ))}
        {more > 0 && <span className="text-[11px] leading-none num">+{more}</span>}
      </span>
      {titles &&
        items.slice(0, MAX_TITLES).map((x) => (
          <span key={x.key} className="hidden w-full truncate text-left text-xs lg:block">
            {x.title}
          </span>
        ))}
    </button>
  );
}
