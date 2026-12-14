import { useState } from 'react';
import { monthOf, type Day, type Month } from '../../lib/date.ts';
import { useNow } from '../../lib/now.ts';
import { useTopics } from '../../topics/data.ts';
import type { Topic } from '../../topics/logic.ts';
import { useRoutines } from '../routine/data.ts';
import { useSupplies } from '../scorte/data.ts';
import { useTodos } from '../todo/data.ts';
import { useExternalEvents } from './events.ts';
import { monthItems, type DayItem } from './logic.ts';

export interface Calendar {
  today: Day;
  selected: Day;
  month: Month;
  selectDay: (day: Day) => void;
  selectMonth: (month: Month) => void;
  /** `null` finché i dati non sono stati caricati la prima volta */
  data: { items: Map<Day, DayItem[]>; topics: Topic[] } | null;
}

/** Giorno scelto, mese mostrato e cosa c'è dentro. Uguale in home e nella pagina. */
export function useCalendar(): Calendar {
  const events = useExternalEvents();
  const todos = useTodos();
  const routines = useRoutines();
  const supplies = useSupplies();
  const topics = useTopics();
  const today = useNow().day;
  // null = oggi, anche se l'app resta aperta a cavallo della mezzanotte
  const [picked, setPicked] = useState<Day | null>(null);
  const selected = picked ?? today;
  const month = monthOf(selected);
  return {
    today,
    selected,
    month,
    selectDay: (day) => {
      setPicked(day === today ? null : day);
    },
    // cambiando mese si sceglie il primo, o oggi se è il mese corrente
    selectMonth: (m) => {
      setPicked(m === monthOf(today) ? null : `${m}-01`);
    },
    data:
      events && todos && routines && supplies && topics
        ? { items: monthItems(month, today, { events, todos, routines, supplies, topics }), topics }
        : null,
  };
}
