import { describe, expect, it } from 'vitest';
import {
  afterShopping,
  budgetChanges,
  entriesIn,
  newRow,
  startDraft,
  totals,
  type BudgetDraft,
  type Entry,
  type Outcome,
} from '../logic.ts';

let n = 0;
const newId = () => `nuovo-${++n}`;
const entry = (p: Partial<Entry>): Entry => ({
  id: newId(),
  user_id: 'u',
  kind: 'fixed',
  name: 'x',
  amount: 10,
  first_month: '2026-01-01',
  last_month: null,
  position: 0,
  ...p,
});
const rent = entry({ id: 'affitto', name: 'Affitto', amount: 600 });
const pay = entry({
  id: 'stipendio',
  kind: 'income',
  name: 'Stipendio',
  amount: 1800,
  first_month: '2026-12-01',
  last_month: '2026-12-01',
  position: 1,
});
const all = [rent, pay];

/** Applica un salvataggio come fa il database. */
function saved(entries: Entry[], o: Outcome): Entry[] {
  if (!o.ok) throw new Error('bozza non valida');
  const ids = new Set([...o.deleted, ...o.upserts.map((e) => e.id)]);
  return [...entries.filter((e) => !ids.has(e.id)), ...o.upserts];
}
const edit = (d: BudgetDraft, id: string, patch: { name?: string; amount?: string }) => ({
  ...d,
  rows: d.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
});
const without = (d: BudgetDraft, id: string) => ({ ...d, rows: d.rows.filter((r) => r.id !== id) });
const summary = (entries: Entry[], month: string) =>
  entriesIn(entries, month).map((e) => `${e.name} ${e.amount}`);

describe('voci e totali di un mese', () => {
  it('le fisse valgono ogni mese, entrate e variabili solo il loro', () => {
    expect(summary(all, '2026-12')).toEqual(['Affitto 600', 'Stipendio 1800']);
    expect(summary(all, '2027-01')).toEqual(['Affitto 600']);
    expect(summary(all, '2025-12')).toEqual([]);
  });

  it('uscite, disponibile e dopo gli acquisti, senza errori sui decimali', () => {
    const t = totals(
      [
        ...all,
        entry({ kind: 'variable', amount: 0.1, last_month: '2026-12-01' }),
        entry({ kind: 'variable', amount: 0.2, last_month: '2026-12-01' }),
      ],
      '2026-12',
    );
    expect(t).toEqual({ income: 1800, fixed: 600, variable: 0.3, out: 600.3, available: 1199.7 });
    expect(afterShopping(t.available, 100.5)).toBe(1099.2);
    expect(afterShopping(50, 80)).toBe(-30);
  });
});

describe('salvataggio della bozza', () => {
  const draft = () => startDraft(all, '2026-12', newId);

  it('senza modifiche non scrive niente', () => {
    expect(budgetChanges(draft(), 'u')).toEqual({ ok: true, upserts: [], deleted: [] });
  });

  it('una fissa cambiata vale da questo mese: i mesi passati restano uguali', () => {
    const after = saved(all, budgetChanges(edit(draft(), 'affitto', { amount: '650' }), 'u'));
    expect(summary(after, '2026-11')).toEqual(['Affitto 600']);
    expect(summary(after, '2026-12')).toEqual(['Affitto 650', 'Stipendio 1800']);
    expect(summary(after, '2027-06')).toEqual(['Affitto 650']);
  });

  it('una fissa tolta sparisce da questo mese, non da quelli passati', () => {
    const after = saved(all, budgetChanges(without(draft(), 'affitto'), 'u'));
    expect(summary(after, '2026-11')).toEqual(['Affitto 600']);
    expect(summary(after, '2026-12')).toEqual(['Stipendio 1800']);
    expect(summary(after, '2027-01')).toEqual([]);
  });

  it('cambiata di nuovo nello stesso mese si corregge sul posto', () => {
    const once = saved(all, budgetChanges(edit(draft(), 'affitto', { amount: '650' }), 'u'));
    const again = startDraft(once, '2026-12', newId);
    const id = again.rows.find((r) => r.name === 'Affitto')?.id ?? '';
    const twice = saved(once, budgetChanges(edit(again, id, { amount: '700' }), 'u'));
    expect(twice).toHaveLength(once.length);
    expect(summary(twice, '2026-12')).toEqual(['Affitto 700', 'Stipendio 1800']);
  });

  it('modificando un mese passato non si tocca una versione successiva già salvata', () => {
    const now = saved(all, budgetChanges(edit(draft(), 'affitto', { amount: '650' }), 'u'));
    const past = startDraft(now, '2026-10', newId);
    const after = saved(now, budgetChanges(edit(past, 'affitto', { amount: '620' }), 'u'));
    expect(summary(after, '2026-09')).toEqual(['Affitto 600']);
    expect(summary(after, '2026-11')).toEqual(['Affitto 620']);
    expect(summary(after, '2026-12')).toEqual(['Affitto 650', 'Stipendio 1800']);
  });

  it('ripetere il salvataggio di una bozza scrive le stesse righe, senza doppioni', () => {
    const d = edit(draft(), 'affitto', { amount: '650' });
    const once = saved(all, budgetChanges(d, 'u'));
    expect(saved(once, budgetChanges(d, 'u'))).toHaveLength(once.length);
  });

  it('righe nuove: le fisse restano attive, le altre valgono un mese; in fondo alla lista', () => {
    const d = draft();
    const fixed = { ...newRow('fixed', newId), name: ' Palestra ', amount: '35,50' };
    const variable = { ...newRow('variable', newId), name: 'Cena', amount: '40' };
    const empty = newRow('income', newId);
    const o = budgetChanges({ ...d, rows: [...d.rows, fixed, variable, empty] }, 'u');
    expect(o).toMatchObject({
      ok: true,
      upserts: [
        { name: 'Palestra', amount: 35.5, last_month: null, position: 2, user_id: 'u' },
        { name: 'Cena', first_month: '2026-12-01', last_month: '2026-12-01', position: 3 },
      ],
    });
  });

  it('campi sbagliati: messaggio sulla riga giusta, e non si scrive niente', () => {
    const half = { ...newRow('variable', newId), id: 'cena', name: 'Cena' };
    const d = edit(draft(), 'affitto', { name: ' ' });
    expect(budgetChanges({ ...d, rows: [...d.rows, half] }, 'u')).toEqual({
      ok: false,
      errors: {
        affitto: { name: 'Scrivi il nome.' },
        cena: { amount: 'Scrivi un importo, per esempio 25.' },
      },
    });
  });
});
