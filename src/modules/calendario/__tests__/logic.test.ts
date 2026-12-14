import { describe, expect, it } from 'vitest';
import { NO_TOPIC_COLOR } from '../../../topics/logic.ts';
import type { ExternalEvent } from '../events.ts';
import { monthItems, type Sources } from '../logic.ts';

const TODAY = '2026-12-14';
const U = { user_id: 'u' };
const EMPTY: Sources = {
  events: [],
  todos: [],
  routines: [],
  supplies: [],
  topics: [{ id: 't', ...U, name: 'Cibo', color: '#E0568F', position: 0 }],
};
const todo = (over: Partial<Sources['todos'][number]>): Sources['todos'][number] => ({
  id: 'todo',
  ...U,
  title: 'Preventivo',
  list: 'work',
  urgency: 'medium',
  due: '2026-12-18',
  price: null,
  done_on: null,
  created_at: '2026-12-01T10:00:00Z',
  ...over,
});
const routine = (over: Partial<Sources['routines'][number]>): Sources['routines'][number] => ({
  id: 'routine',
  ...U,
  name: 'Lenzuola',
  every_days: 7,
  last_done: '2026-12-10',
  topic_id: null,
  ...over,
});
const supply = (over: Partial<Sources['supplies'][number]>): Sources['supplies'][number] => ({
  id: 'supply',
  ...U,
  name: 'Riso',
  pack_size: 800,
  left_qty: 800,
  left_on: TODAY,
  daily_use: 200,
  unit: 'g',
  topic_id: 't',
  ...over,
});
const event = (over: Partial<ExternalEvent>): ExternalEvent => ({
  id: 'event',
  title: 'Dentista',
  start: '2026-12-18T09:00:00Z',
  end: '2026-12-18T10:30:00Z',
  allDay: false,
  ...over,
});

/** giorno → testi, solo i giorni con qualcosa */
const texts = (s: Partial<Sources>, month = '2026-12', field: 'title' | 'detail' = 'title') =>
  Object.fromEntries(
    [...monthItems(month, TODAY, { ...EMPTY, ...s })]
      .filter(([, items]) => items.length)
      .map(([day, items]) => [day, items.map((x) => x[field])]),
  );

describe('cosa c’è in un giorno', () => {
  it('impegni in cima, poi to do per urgenza, routine, scorte', () => {
    const day = monthItems('2026-12', TODAY, {
      ...EMPTY,
      supplies: [supply({})],
      routines: [routine({ last_done: '2026-12-11' })],
      todos: [todo({}), todo({ id: 'b', title: 'Urgente', urgency: 'high' })],
      events: [event({})],
    }).get('2026-12-18');
    expect(day?.map((x) => [x.shape, x.color, x.title, x.detail])).toEqual([
      ['dash', 'var(--color-ink)', 'Dentista', '10:00–11:30'],
      ['square', 'var(--color-high)', 'Urgente', 'To do · Lavoro · urgenza alta'],
      ['square', 'var(--color-medium)', 'Preventivo', 'To do · Lavoro · urgenza media'],
      ['dot', NO_TOPIC_COLOR, 'Lenzuola', 'Routine'],
      ['dot', '#E0568F', 'Riso', 'Scorta che finisce · Cibo'],
    ]);
  });

  it('to do: solo quelle aperte e con scadenza nel mese', () => {
    const todos = [
      todo({ id: 'a' }),
      todo({ id: 'b', due: null }),
      todo({ id: 'c', done_on: TODAY }),
      todo({ id: 'd', due: '2027-01-02' }),
    ];
    expect(texts({ todos })).toEqual({ '2026-12-18': ['Preventivo'] });
    expect(texts({ todos }, '2027-01')).toEqual({ '2027-01-02': ['Preventivo'] });
  });
});

describe('routine', () => {
  it('in tutte le date previste, anche nei mesi dopo', () => {
    const routines = [routine({})];
    expect(Object.keys(texts({ routines }))).toEqual(['2026-12-17', '2026-12-24', '2026-12-31']);
    expect(Object.keys(texts({ routines }, '2027-01'))).toEqual([
      '2027-01-07',
      '2027-01-14',
      '2027-01-21',
      '2027-01-28',
    ]);
    expect(texts({ routines }, '2026-11')).toEqual({});
  });

  it('in ritardo: compare su oggi, e le date dopo si contano da oggi', () => {
    const routines = [routine({ last_done: '2026-12-04' })];
    expect(texts({ routines }, '2026-12', 'detail')).toEqual({
      '2026-12-14': ['Routine · in ritardo di 3 giorni'],
      '2026-12-21': ['Routine'],
      '2026-12-28': ['Routine'],
    });
  });

  it('cambiando la frequenza le date si spostano', () => {
    expect(Object.keys(texts({ routines: [routine({ every_days: 10 })] }))).toEqual([
      '2026-12-20',
      '2026-12-30',
    ]);
  });

  it('di ogni giorno: solo su oggi, finché non è fatta', () => {
    const daily = (last_done: string | null) => ({
      routines: [routine({ every_days: 1, last_done })],
    });
    expect(Object.keys(texts(daily('2026-12-13')))).toEqual([TODAY]);
    expect(Object.keys(texts(daily(null)))).toEqual([TODAY]);
    expect(texts(daily(TODAY))).toEqual({});
    expect(texts(daily('2026-12-13'), '2027-01')).toEqual({});
  });
});

describe('scorte', () => {
  it('nel giorno in cui finiscono; cambiando il consumo si spostano', () => {
    expect(Object.keys(texts({ supplies: [supply({})] }))).toEqual(['2026-12-18']);
    expect(Object.keys(texts({ supplies: [supply({ daily_use: 100 })] }))).toEqual(['2026-12-22']);
    expect(texts({ supplies: [supply({ daily_use: 0 })] })).toEqual({});
  });

  it('già finita: resta nel suo giorno', () => {
    expect(texts({ supplies: [supply({ left_on: '2026-12-05' })] }, '2026-12', 'detail')).toEqual({
      '2026-12-09': ['Scorta finita · Cibo'],
    });
  });
});

describe('impegni esterni', () => {
  const when = (over: Partial<ExternalEvent>) =>
    texts({ events: [event(over)] }, '2026-12', 'detail');

  it('giorno intero, anche a cavallo di due mesi', () => {
    expect(when({ allDay: true, start: '2026-11-29', end: '2026-12-02' })).toEqual({
      '2026-12-01': ['Tutto il giorno'],
      '2026-12-02': ['Tutto il giorno'],
    });
  });

  it('a cavallo della mezzanotte, ora di Roma', () => {
    expect(when({ start: '2026-12-18T21:00:00Z', end: '2026-12-19T01:30:00Z' })).toEqual({
      '2026-12-18': ['Dalle 22:00'],
      '2026-12-19': ['Fino alle 2:30'],
    });
  });

  it('se finisce a mezzanotte non tocca il giorno dopo', () => {
    expect(when({ start: '2026-12-18T21:00:00Z', end: '2026-12-18T23:00:00Z' })).toEqual({
      '2026-12-18': ['22:00–0:00'],
    });
  });

  it('prima quelli di tutto il giorno, poi per orario', () => {
    const events = [
      event({ id: 'b', title: 'Tardi', start: '2026-12-18T15:00:00Z' }),
      event({ id: 'a', title: 'Presto', start: '2026-12-18T07:00:00Z' }),
      event({ id: 'c', title: 'Intero', allDay: true, start: '2026-12-18', end: '2026-12-18' }),
    ];
    expect(texts({ events })['2026-12-18']).toEqual(['Intero', 'Presto', 'Tardi']);
  });
});
