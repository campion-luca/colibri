import { budget } from './budget/index.ts';
import { calendario } from './calendario/index.ts';
import { impostazioni } from './impostazioni/index.ts';
import { routine } from './routine/index.ts';
import { scorte } from './scorte/index.ts';
import { tempi } from './tempi/index.ts';
import { todo } from './todo/index.ts';
import type { ModuleDef } from './types.ts';

/*
 * Elenco unico dei moduli, nell'ordine del menù. Menù, indirizzi e home leggono da qui:
 * per aggiungerne uno basta la sua cartella e una riga in questo elenco.
 */
export const MODULES: readonly ModuleDef[] = [
  todo,
  budget,
  scorte,
  routine,
  tempi,
  calendario,
  impostazioni,
];

export const HOME_CARDS = MODULES.flatMap((m) => (m.home ? [{ id: m.id, ...m.home }] : [])).sort(
  (a, b) => a.order - b.order,
);
