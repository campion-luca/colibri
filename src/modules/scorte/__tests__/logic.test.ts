import { describe, expect, it } from 'vitest';
import type { Topic } from '../../../topics/logic.ts';
import {
  daysLeft,
  endsOn,
  isFresh,
  leftOn,
  newSupply,
  sortSupplies,
  startSupplies,
  supplyChanges,
  type Supply,
  type SupplyDraftRow,
} from '../logic.ts';

const TODAY = '2026-12-14';
const FOOD: Topic = { id: 't', user_id: 'u', name: 'Cibo', color: '#E0568F', position: 0 };

const supply = (over: Partial<Supply> = {}): Supply => ({
  id: 's',
  user_id: 'u',
  name: 'Riso',
  pack_size: 800,
  left_qty: 800,
  left_on: TODAY,
  daily_use: 200,
  unit: 'g',
  topic_id: 't',
  ...over,
});

/** Salva dopo aver cambiato alcuni campi dell'unica riga. */
const save = (s: Supply, patch: Partial<SupplyDraftRow>, today = TODAY) => {
  const draft = startSupplies([s], [FOOD], today);
  return supplyChanges({ ...draft, rows: draft.rows.map((r) => ({ ...r, ...patch })) }, 'u');
};

describe('quanto resta', () => {
  it('800 g a 200 g al giorno durano 4 giorni', () => {
    expect(daysLeft(supply(), TODAY)).toBe(4);
    expect(endsOn(supply())).toBe('2026-12-18');
    expect(leftOn(supply(), '2026-12-17')).toBe(200);
    expect(leftOn(supply(), '2026-12-18')).toBe(0);
  });

  it('cala da sola con i giorni, e non va sotto zero', () => {
    expect(leftOn(supply(), '2026-12-15')).toBe(600);
    expect(daysLeft(supply(), '2026-12-15')).toBe(3);
    expect(leftOn(supply(), '2027-01-30')).toBe(0);
    expect(daysLeft(supply(), '2026-12-20')).toBe(-2);
  });

  it('attraverso il cambio dell’ora i giorni restano giusti', () => {
    const s = supply({ left_on: '2027-03-27' });
    expect(leftOn(s, '2027-03-29')).toBe(400);
    expect(endsOn(s)).toBe('2027-03-31');
  });

  it('decimali senza errori di arrotondamento', () => {
    const s = supply({ pack_size: 0.3, left_qty: 0.3, daily_use: 0.1 });
    expect(daysLeft(s, TODAY)).toBe(3);
    expect(leftOn(s, '2026-12-16')).toBe(0.1);
  });

  it('se non si consuma non finisce', () => {
    expect(endsOn(supply({ daily_use: 0 }))).toBeNull();
    expect(daysLeft(supply({ daily_use: 0 }), TODAY)).toBeNull();
    expect(leftOn(supply({ daily_use: 0 }), '2027-12-14')).toBe(800);
    // durata assurda: si tratta allo stesso modo, invece di dare una data impossibile
    expect(endsOn(supply({ left_qty: 99_999_999, daily_use: 0.001 }))).toBeNull();
  });

  it('prima quelle che finiscono prima, in fondo quelle che non finiscono', () => {
    const a = supply({ id: 'a', daily_use: 0 });
    const b = supply({ id: 'b' });
    const c = supply({ id: 'c', daily_use: 400 });
    expect(sortSupplies([a, b, c]).map((s) => s.id)).toEqual(['c', 'b', 'a']);
  });

  it('piena da oggi', () => {
    expect(isFresh(supply(), TODAY)).toBe(true);
    expect(isFresh(supply(), '2026-12-15')).toBe(false);
    expect(isFresh(supply({ left_qty: 500 }), TODAY)).toBe(false);
  });
});

describe('Modifica', () => {
  const old = supply({ left_on: '2026-12-12' }); // oggi ne restano 400

  it('mostra il rimasto di oggi, e senza modifiche non scrive niente', () => {
    expect(startSupplies([old], [FOOD], TODAY).rows[0]?.left).toBe('400');
    expect(save(old, {})).toEqual({ ok: true, upserts: [], deleted: [] });
  });

  it('cambiando il consumo riparte da quello che resta oggi', () => {
    expect(save(old, { daily: '100' })).toEqual({
      ok: true,
      upserts: [{ ...old, daily_use: 100, left_qty: 400, left_on: TODAY }],
      deleted: [],
    });
  });

  it('cambiando il rimasto vale da oggi', () => {
    expect(save(old, { left: '250,5' })).toMatchObject({
      upserts: [{ left_qty: 250.5, left_on: TODAY }],
    });
  });

  it('cambiando solo il nome la quantità non si tocca', () => {
    expect(save(old, { name: 'Riso basmati' })).toMatchObject({
      upserts: [{ name: 'Riso basmati', left_qty: 800, left_on: '2026-12-12' }],
    });
  });

  it('nuova: con il rimasto vuoto la confezione è piena', () => {
    const row = { ...newSupply('n'), name: 'Shampoo', pack: '250', unit: 'ml', daily: '7,5' };
    expect(supplyChanges({ today: TODAY, originals: [], rows: [row] }, 'u')).toEqual({
      ok: true,
      upserts: [
        {
          id: 'n',
          user_id: 'u',
          name: 'Shampoo',
          pack_size: 250,
          unit: 'ml',
          daily_use: 7.5,
          topic_id: null,
          left_qty: 250,
          left_on: TODAY,
        },
      ],
      deleted: [],
    });
  });

  it('una riga nuova lasciata vuota si ignora, una tolta si elimina', () => {
    const draft = { today: TODAY, originals: [old], rows: [newSupply('n')] };
    expect(supplyChanges(draft, 'u')).toEqual({ ok: true, upserts: [], deleted: ['s'] });
  });

  it('segnala i campi sbagliati', () => {
    const r = save(old, { name: ' ', pack: '0', unit: '', left: 'boh', daily: '' });
    expect(r.ok || Object.keys(r.errors.s ?? {})).toEqual([
      'name',
      'pack',
      'unit',
      'left',
      'daily',
    ]);
  });

  it('un argomento appena eliminato si stacca', () => {
    const draft = startSupplies([old], [], TODAY);
    expect(draft.rows[0]?.topicId).toBeNull();
    expect(supplyChanges(draft, 'u')).toMatchObject({ upserts: [{ topic_id: null }] });
  });
});
