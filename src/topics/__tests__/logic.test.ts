import { describe, expect, it } from 'vitest';
import { sortTopics, startTopics, topicChanges, topicOf, type Topic } from '../logic.ts';

const topic = (id: string, position: number, name = id): Topic => ({
  id,
  user_id: 'u',
  name,
  color: '#1E6FD0',
  position,
});
const A = topic('a', 0, 'Igiene');
const B = topic('b', 1, 'Cibo');

describe('macro-argomenti', () => {
  it('in ordine di posizione', () => {
    expect(sortTopics([B, A]).map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('facoltativo: senza id o con un id sconosciuto non c’è', () => {
    expect(topicOf([A, B], 'b')).toBe(B);
    expect(topicOf([A, B], null)).toBeUndefined();
    expect(topicOf([A, B], 'eliminato')).toBeUndefined();
  });

  it('senza modifiche non scrive niente', () => {
    expect(topicChanges(startTopics([B, A]), 'u')).toEqual({ ok: true, upserts: [], deleted: [] });
  });

  it('scrive solo le righe cambiate, le nuove in fondo, e toglie le eliminate', () => {
    const draft = startTopics([A, B]);
    draft.rows = [
      { id: 'b', name: ' Spesa ', color: '#E0568F' },
      { id: 'n', name: 'Casa', color: '#333333' },
      { id: 'vuota', name: ' ', color: '#5f5b51' },
    ];
    expect(topicChanges(draft, 'u')).toEqual({
      ok: true,
      upserts: [
        { ...B, name: 'Spesa', color: '#E0568F' },
        { id: 'n', user_id: 'u', name: 'Casa', color: '#333333', position: 2 },
      ],
      deleted: ['a'],
    });
  });

  it('il nome di un argomento esistente non può restare vuoto', () => {
    const draft = startTopics([A]);
    draft.rows = [{ id: 'a', name: '', color: A.color }];
    expect(topicChanges(draft, 'u')).toEqual({
      ok: false,
      errors: { a: { name: 'Scrivi il nome.' } },
    });
  });
});
