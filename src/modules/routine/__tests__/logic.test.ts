import { describe, expect, it } from 'vitest';
import type { Topic } from '../../../topics/logic.ts';
import {
  lateBy,
  newRoutine,
  nextOn,
  routineChanges,
  sortRoutines,
  startRoutines,
  type Routine,
  type RoutineDraftRow,
} from '../logic.ts';

const TODAY = '2026-12-14';
const HYGIENE: Topic = { id: 't', user_id: 'u', name: 'Igiene', color: '#1E6FD0', position: 0 };

const routine = (over: Partial<Routine> = {}): Routine => ({
  id: 'r',
  user_id: 'u',
  name: 'Lenzuola',
  every_days: 7,
  last_done: '2026-12-10',
  topic_id: 't',
  ...over,
});

const save = (r: Routine, patch: Partial<RoutineDraftRow>) => {
  const draft = startRoutines([r], [HYGIENE], TODAY);
  return routineChanges({ ...draft, rows: draft.rows.map((x) => ({ ...x, ...patch })) }, 'u');
};

describe('prossima data', () => {
  it('ultima volta più intervallo', () => {
    expect(nextOn(routine(), TODAY)).toBe('2026-12-17');
    expect(lateBy(routine(), TODAY)).toBe(0);
  });

  it('se è passata è in ritardo, il giorno stesso no', () => {
    expect(lateBy(routine({ last_done: '2026-12-07' }), TODAY)).toBe(0);
    expect(lateBy(routine({ last_done: '2026-12-04' }), TODAY)).toBe(3);
  });

  it('mai fatta: è da fare oggi, senza ritardo', () => {
    expect(nextOn(routine({ last_done: null }), TODAY)).toBe(TODAY);
    expect(lateBy(routine({ last_done: null }), TODAY)).toBe(0);
  });

  it('prima quelle da fare prima', () => {
    const late = routine({ id: 'late', last_done: '2026-11-01' });
    const never = routine({ id: 'never', last_done: null });
    expect(sortRoutines([routine(), never, late], TODAY).map((r) => r.id)).toEqual([
      'late',
      'never',
      'r',
    ]);
  });
});

describe('Modifica', () => {
  it('senza modifiche non scrive niente', () => {
    expect(save(routine(), {})).toEqual({ ok: true, upserts: [], deleted: [] });
  });

  it('cambiando la frequenza la prossima data si sposta', () => {
    const r = save(routine(), { every: '10' });
    expect(r).toEqual({ ok: true, upserts: [routine({ every_days: 10 })], deleted: [] });
    expect(nextOn(routine({ every_days: 10 }), TODAY)).toBe('2026-12-20');
  });

  it('ultima volta vuota = mai fatta', () => {
    expect(save(routine(), { lastDone: '' })).toMatchObject({ upserts: [{ last_done: null }] });
  });

  it('segnala i campi sbagliati', () => {
    expect(save(routine(), { name: '', every: '0', lastDone: '2026-12-15' })).toEqual({
      ok: false,
      errors: {
        r: {
          name: 'Scrivi il nome.',
          every: 'Scrivi i giorni, per esempio 7.',
          lastDone: 'Non può essere nel futuro.',
        },
      },
    });
    for (const every of ['', '1,5', '-3', '3651', 'sette']) {
      expect(save(routine(), { every }).ok).toBe(false);
    }
    expect(save(routine(), { lastDone: '0026-12-01' }).ok).toBe(false);
  });

  it('nuova, vuota, tolta', () => {
    const rows = [{ ...newRoutine('n'), name: 'Filtro', every: '90' }, newRoutine('vuota')];
    expect(routineChanges({ today: TODAY, originals: [routine()], rows }, 'u')).toEqual({
      ok: true,
      upserts: [
        { id: 'n', user_id: 'u', name: 'Filtro', every_days: 90, last_done: null, topic_id: null },
      ],
      deleted: ['r'],
    });
  });

  it('un argomento appena eliminato si stacca', () => {
    expect(startRoutines([routine()], [], TODAY).rows[0]?.topicId).toBeNull();
  });
});
