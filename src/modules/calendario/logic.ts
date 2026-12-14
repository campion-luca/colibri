import { nowIn } from '../../lib/clock.ts';
import { addDays, daysOf, type Day, type Month } from '../../lib/date.ts';
import { fmtTime } from '../../lib/format.ts';
import { NO_TOPIC_COLOR, topicOf, type Topic } from '../../topics/logic.ts';
import { lateBy, plannedOn, type Routine } from '../routine/logic.ts';
import { endsOn, type Supply } from '../scorte/logic.ts';
import { LISTS, URGENCIES, byUrgency } from '../todo/logic.ts';
import type { Todo, Urgency } from '../todo/types.ts';
import type { ExternalEvent } from './events.ts';

/** trattino = impegno iPhone, quadratino = to do, bollino = routine o scorta */
export type Shape = 'dash' | 'square' | 'dot';

/** Una cosa di un giorno: il simbolo nella griglia e la riga nel pannello. */
export interface DayItem {
  key: string;
  shape: Shape;
  /** colore CSS */
  color: string;
  title: string;
  detail: string;
}

export interface Sources {
  events: readonly ExternalEvent[];
  todos: readonly Todo[];
  routines: readonly Routine[];
  supplies: readonly Supply[];
  topics: readonly Topic[];
}

export const INK = 'var(--color-ink)';
export const URGENCY_COLOR: Record<Urgency, string> = {
  high: 'var(--color-high)',
  medium: 'var(--color-medium)',
  low: 'var(--color-low)',
};

/** Giorni coperti da un impegno e testo dell'orario per ciascuno. */
function eventSpan(e: ExternalEvent): { first: Day; last: Day; when: (day: Day) => string } {
  const whole = 'Tutto il giorno';
  if (e.allDay) return { first: e.start, last: e.end, when: () => whole };
  const start = nowIn(new Date(e.start));
  const end = nowIn(new Date(e.end));
  // se finisce a mezzanotte, il giorno dopo non c'entra
  const atMidnight = end.minute === 0 && end.day > start.day;
  const last = atMidnight ? addDays(end.day, -1) : end.day;
  return {
    first: start.day,
    last,
    when: (day) => {
      if (start.day === last) return `${fmtTime(start.minute)}–${fmtTime(end.minute)}`;
      if (day === start.day) return `Dalle ${fmtTime(start.minute)}`;
      if (day === last && !atMidnight) return `Fino alle ${fmtTime(end.minute)}`;
      return whole;
    },
  };
}

/**
 * Cosa c'è in ogni giorno del mese. In ogni giorno: impegni iPhone, to do dalla più urgente,
 * routine, scorte.
 */
export function monthItems(month: Month, today: Day, s: Sources): Map<Day, DayItem[]> {
  const days = daysOf(month);
  const [from = '', to = ''] = [days[0], days.at(-1)];
  const items = new Map<Day, DayItem[]>(days.map((d) => [d, []]));
  // i giorni fuori dal mese si ignorano
  const add = (day: Day, item: DayItem) => items.get(day)?.push(item);
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'it');
  const topicParts = (id: string | null): { color: string; suffix: string } => {
    const topic = topicOf(s.topics, id);
    return { color: topic?.color ?? NO_TOPIC_COLOR, suffix: topic ? ` · ${topic.name}` : '' };
  };

  const events = [...s.events].sort(
    (a, b) => Number(b.allDay) - Number(a.allDay) || Date.parse(a.start) - Date.parse(b.start),
  );
  for (const e of events) {
    const { first, last, when } = eventSpan(e);
    for (const day of days) {
      if (day < first || day > last) continue;
      add(day, { key: e.id, shape: 'dash', color: INK, title: e.title, detail: when(day) });
    }
  }

  for (const t of s.todos.filter((x) => x.done_on === null).sort(byUrgency)) {
    if (!t.due) continue;
    const list = LISTS.find((l) => l.id === t.list)?.label ?? '';
    const urgency = URGENCIES.find((u) => u.id === t.urgency)?.label.toLowerCase() ?? '';
    add(t.due, {
      key: t.id,
      shape: 'square',
      color: URGENCY_COLOR[t.urgency],
      title: t.title,
      detail: `To do · ${list} · urgenza ${urgency}`,
    });
  }

  for (const r of [...s.routines].sort(byName)) {
    const { color, suffix } = topicParts(r.topic_id);
    const late = lateBy(r, today);
    for (const day of plannedOn(r, today, from, to)) {
      const delay =
        day === today && late
          ? ` · in ritardo di ${late === 1 ? '1 giorno' : `${late} giorni`}`
          : '';
      add(day, {
        key: r.id,
        shape: 'dot',
        color,
        title: r.name,
        detail: `Routine${suffix}${delay}`,
      });
    }
  }

  for (const p of [...s.supplies].sort(byName)) {
    const end = endsOn(p);
    if (!end) continue;
    const { color, suffix } = topicParts(p.topic_id);
    add(end, {
      key: p.id,
      shape: 'dot',
      color,
      title: p.name,
      detail: `${end < today ? 'Scorta finita' : 'Scorta che finisce'}${suffix}`,
    });
  }
  return items;
}
