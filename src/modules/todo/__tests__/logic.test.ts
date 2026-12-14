import { describe, expect, it } from 'vitest';
import { checkDraft, doneTodos, openTodos, shoppingTotal, type TodoDraft } from '../logic.ts';
import type { Todo } from '../types.ts';

let n = 0;
const todo = (p: Partial<Todo>): Todo => ({
  id: String(++n),
  user_id: 'u',
  title: 'x',
  list: 'work',
  urgency: 'medium',
  due: null,
  price: null,
  done_on: null,
  created_at: `2026-12-01T10:00:${String(n).padStart(2, '0')}Z`,
  ...p,
});
const titles = (list: Todo[]) => list.map((t) => t.title);

describe('ordine delle liste', () => {
  it('per urgenza, poi per scadenza (senza scadenza in fondo), poi dalla più vecchia', () => {
    const all = [
      todo({ title: 'bassa', urgency: 'low', due: '2026-12-01' }),
      todo({ title: 'media senza data' }),
      todo({ title: 'media tardi', due: '2027-01-10' }),
      todo({ title: 'media presto', due: '2026-12-20' }),
      todo({ title: 'alta', urgency: 'high' }),
      todo({ title: 'media senza data 2' }),
      todo({ title: 'altra lista', list: 'personal', urgency: 'high' }),
      todo({ title: 'fatta', urgency: 'high', done_on: '2026-12-02' }),
    ];
    expect(titles(openTodos(all, 'work'))).toEqual([
      'alta',
      'media presto',
      'media tardi',
      'media senza data',
      'media senza data 2',
      'bassa',
    ]);
  });

  it('completate: solo quelle della lista, dalla più recente', () => {
    const all = [
      todo({ title: 'vecchia', done_on: '2026-12-01' }),
      todo({ title: 'recente', done_on: '2026-12-10' }),
      todo({ title: 'aperta' }),
      todo({ title: 'altra', list: 'shopping', done_on: '2026-12-11' }),
    ];
    expect(titles(doneTodos(all, 'work', '2026-12-14', null))).toEqual(['recente', 'vecchia']);
  });

  it('completate: nascoste dopo i giorni scelti nelle Impostazioni', () => {
    const all = [
      todo({ title: 'ieri', done_on: '2026-12-13' }),
      todo({ title: '13 giorni fa', done_on: '2026-12-01' }),
      todo({ title: '14 giorni fa', done_on: '2026-11-30' }),
      todo({ title: 'aperta' }),
    ];
    const shown = (days: number | null) => titles(doneTodos(all, 'work', '2026-12-14', days));
    expect(shown(14)).toEqual(['ieri', '13 giorni fa']);
    expect(shown(30)).toEqual(['ieri', '13 giorni fa', '14 giorni fa']);
    expect(shown(null)).toHaveLength(3);
    expect(titles(openTodos(all, 'work'))).toEqual(['aperta']);
  });
});

describe('totale di "Da comprare"', () => {
  it('somma solo le voci aperte con un prezzo', () => {
    const buy = (price: number | null, done_on: string | null = null) =>
      todo({ list: 'shopping', price, done_on });
    const all = [buy(0.1), buy(0.2), buy(50), buy(null), buy(99, '2026-12-01'), todo({})];
    expect(shoppingTotal(all)).toBe(50.3);
    expect(shoppingTotal([])).toBe(0);
  });
});

describe('controllo prima di salvare', () => {
  const draft = (p: Partial<TodoDraft>): TodoDraft => ({
    title: 'Pane',
    list: 'shopping',
    urgency: 'low',
    due: '',
    price: '',
    ...p,
  });

  it('senza urgenza non si salva', () => {
    expect(checkDraft(draft({ urgency: null }))).toEqual({
      ok: false,
      errors: { urgency: 'Scegli l’urgenza.' },
    });
  });

  it('senza titolo non si salva, e gli errori si vedono tutti insieme', () => {
    const r = checkDraft(draft({ title: '  ', urgency: null, price: 'boh' }));
    expect(r.ok ? [] : Object.keys(r.errors).sort()).toEqual(['price', 'title', 'urgency']);
  });

  it('pulisce il titolo; scadenza e prezzo sono facoltativi', () => {
    expect(checkDraft(draft({ title: ' Pane ' }))).toEqual({
      ok: true,
      todo: { title: 'Pane', list: 'shopping', urgency: 'low', due: null, price: null },
    });
    expect(checkDraft(draft({ due: '2026-12-24', price: '12,50' }))).toMatchObject({
      todo: { due: '2026-12-24', price: 12.5 },
    });
  });

  it('il prezzo conta solo per "Da comprare"', () => {
    expect(checkDraft(draft({ list: 'work', price: 'boh' }))).toMatchObject({
      ok: true,
      todo: { price: null },
    });
  });
});
