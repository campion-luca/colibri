import { describe, expect, it } from 'vitest';
import {
  draftTotal,
  parseMinutes,
  removeTiming,
  startTimings,
  timingChanges,
  timingsIn,
  totalMinutes,
  type Timing,
  type TimingSet,
  type TimingsDraft,
} from '../logic.ts';

const timing = (id: string, minutes: number, position: number): Timing => ({
  id,
  user_id: 'u',
  name: id,
  minutes,
  position,
});
const CAR = timing('macchina', 12, 0);
const LOCKER = timing('spogliatoio', 8, 1);
const BACK = timing('rientro', 15, 2);
const ALL = [BACK, CAR, LOCKER];
const GYM: TimingSet = {
  id: 'palestra',
  user_id: 'u',
  name: 'Palestra, escluso l’allenamento',
  position: 0,
  timing_set_items: [{ timing_id: 'rientro' }, { timing_id: 'macchina' }],
};
const start = (over: Partial<TimingsDraft> = {}) => ({ ...startTimings(ALL, [GYM]), ...over });
const NOTHING = { upserts: [], deleted: [] };

describe('combinazioni', () => {
  it('sommano le misure scelte, nell’ordine dell’elenco', () => {
    const mine = timingsIn(GYM, ALL);
    expect(mine.map((t) => t.id)).toEqual(['macchina', 'rientro']);
    expect(totalMinutes(mine)).toBe(27);
    expect(totalMinutes([])).toBe(0);
  });
});

describe('Modifica', () => {
  it('senza modifiche non scrive niente, qualunque sia l’ordine arrivato dal server', () => {
    expect(timingChanges(start(), 'u')).toMatchObject({
      ok: true,
      timings: NOTHING,
      sets: NOTHING,
    });
  });

  it('il totale segue quello che si scrive', () => {
    const d = start();
    const set = d.setRows[0] ?? { id: '', name: '', timingIds: [] };
    expect(draftTotal(d, set)).toBe(27);
    const timingRows = d.timingRows.map((r) => (r.id === 'macchina' ? { ...r, minutes: '20' } : r));
    expect(draftTotal({ ...d, timingRows }, set)).toBe(35);
    expect(draftTotal(d, { ...set, timingIds: [...set.timingIds, 'spogliatoio'] })).toBe(35);
  });

  it('cambiare i minuti scrive solo la misura: la combinazione si ricalcola da sola', () => {
    const d = start();
    const timingRows = d.timingRows.map((r) => (r.id === 'macchina' ? { ...r, minutes: '20' } : r));
    expect(timingChanges({ ...d, timingRows }, 'u')).toMatchObject({
      timings: { upserts: [{ ...CAR, minutes: 20 }], deleted: [] },
      sets: NOTHING,
    });
  });

  it('misura e combinazione nuove nello stesso salvataggio', () => {
    const d = start();
    const r = timingChanges(
      {
        ...d,
        timingRows: [
          ...d.timingRows,
          { id: 'doccia', name: ' Doccia ', minutes: '10' },
          { id: 'vuota', name: '', minutes: '' },
        ],
        setRows: [
          ...d.setRows,
          // "vuota" scelta e poi svuotata: non deve finire nel database
          { id: 'sera', name: 'Sera', timingIds: ['vuota', 'doccia', 'macchina'] },
          { id: 'niente', name: ' ', timingIds: [] },
        ],
      },
      'u',
    );
    expect(r).toEqual({
      ok: true,
      timings: {
        ok: true,
        upserts: [{ id: 'doccia', user_id: 'u', name: 'Doccia', minutes: 10, position: 3 }],
        deleted: [],
      },
      sets: {
        ok: true,
        upserts: [
          {
            id: 'sera',
            user_id: 'u',
            name: 'Sera',
            position: 1,
            timing_set_items: [{ timing_id: 'macchina' }, { timing_id: 'doccia' }],
          },
        ],
        deleted: [],
      },
    });
  });

  it('togliere una misura la toglie anche dalle combinazioni', () => {
    expect(timingChanges(removeTiming(start(), 'rientro'), 'u')).toMatchObject({
      ok: true,
      timings: { upserts: [], deleted: ['rientro'] },
      sets: { upserts: [{ id: 'palestra', timing_set_items: [{ timing_id: 'macchina' }] }] },
    });
  });

  it('una combinazione senza misure o senza nome non si salva', () => {
    const empty = removeTiming(removeTiming(start(), 'rientro'), 'macchina');
    expect(timingChanges(empty, 'u')).toEqual({
      ok: false,
      timingErrors: {},
      setErrors: { palestra: { timings: 'Scegli almeno una misura.' } },
    });
    const d = start();
    const unnamed = { ...d, setRows: d.setRows.map((s) => ({ ...s, name: '' })) };
    expect(timingChanges(unnamed, 'u')).toMatchObject({
      setErrors: { palestra: { name: 'Scrivi il nome.' } },
    });
  });

  it('eliminare una combinazione non tocca le misure', () => {
    expect(timingChanges(start({ setRows: [] }), 'u')).toMatchObject({
      timings: NOTHING,
      sets: { upserts: [], deleted: ['palestra'] },
    });
  });

  it('minuti: interi da 1 a 10.000', () => {
    expect(['12', ' 5 ', '10000'].map(parseMinutes)).toEqual([12, 5, 10_000]);
    expect(['', '0', '1,5', '-3', '10001', 'dieci'].map(parseMinutes)).toEqual(Array(6).fill(null));
  });
});
