import { describe, expect, it } from 'vitest';
import { applyChanges, type Change } from '../ops.ts';

const rows = [
  { id: 'a', title: 'A' },
  { id: 'b', title: 'B' },
];
const ins = (id: string): Change => ({ type: 'insert', table: 'todos', row: { id, title: id } });
const upd = (rowId: string, title: string): Change => ({
  type: 'update',
  table: 'todos',
  rowId,
  patch: { title },
});
const del = (rowId: string): Change => ({ type: 'delete', table: 'todos', rowId });

describe('applyChanges: le modifiche in coda sopra le righe del server', () => {
  it('aggiunge, cambia e toglie in ordine, senza toccare le righe di partenza', () => {
    expect(applyChanges(rows, [ins('c'), upd('c', 'C!'), upd('a', 'A!'), del('b')])).toEqual([
      { id: 'a', title: 'A!' },
      { id: 'c', title: 'C!' },
    ]);
    expect(rows).toHaveLength(2);
  });

  it('un inserimento già arrivato al server non crea doppioni', () => {
    expect(applyChanges(rows, [ins('a')])).toEqual(rows);
  });

  it('una riga tolta da un altro dispositivo non torna per una modifica in coda', () => {
    expect(applyChanges(rows, [upd('sparita', 'x'), del('sparita')])).toEqual(rows);
  });
});
