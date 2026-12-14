import { describe, expect, it } from 'vitest';
import {
  MAX_ATTEMPTS,
  SyncError,
  flushQueue,
  toSyncError,
  type Queued,
  type QueueAccess,
} from '../queue.ts';

function memQueue(
  start: Queued[],
): QueueAccess<Queued> & { list: () => Queued[]; push: (b: Queued) => void } {
  let q = [...start];
  return {
    push: (b) => {
      q = [...q, b];
    },
    head: () => q[0],
    remove: (id) => {
      q = q.filter((b) => b.id !== id);
    },
    bump: (id) => {
      const n = (q.find((b) => b.id === id)?.attempts ?? 0) + 1;
      q = q.map((b) => (b.id === id ? { ...b, attempts: n } : b));
      return n;
    },
    list: () => q,
  };
}
const B = (id: string): Queued => ({ id, attempts: 0 });

describe('flushQueue: invio in ordine, sicuro da ripetere', () => {
  it('svuota la coda in ordine', async () => {
    const q = memQueue([B('1'), B('2'), B('3')]);
    const sent: string[] = [];
    const r = await flushQueue(q, (b) => {
      sent.push(b.id);
      return Promise.resolve();
    });
    expect(sent).toEqual(['1', '2', '3']);
    expect(r).toEqual({ status: 'done', dropped: [] });
    expect(q.list()).toEqual([]);
  });

  it('senza rete si ferma e tiene tutto (anche il pacchetto in corso)', async () => {
    const q = memQueue([B('1'), B('2')]);
    const r = await flushQueue(q, () => Promise.reject(new SyncError('Failed to fetch', true)));
    expect(r.status).toBe('offline');
    expect(q.list()).toEqual([B('1'), B('2')]);
  });

  it('errore vero: riprova più tardi; dopo 5 tentativi scarta solo quel pacchetto', async () => {
    const q = memQueue([B('bad'), B('ok')]);
    const send = (b: Queued) =>
      b.id === 'bad' ? Promise.reject(new SyncError('23514: check', false)) : Promise.resolve();
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      expect((await flushQueue(q, send)).status).toBe('retry');
      expect(q.list()[0]?.attempts).toBe(i);
    }
    const r = await flushQueue(q, send);
    expect(r.status).toBe('done');
    expect(r.dropped.map((b) => b.id)).toEqual(['bad']);
    expect(q.list()).toEqual([]);
  });

  it('i pacchetti aggiunti durante l’invio partono nello stesso giro', async () => {
    const q = memQueue([B('1')]);
    const sent: string[] = [];
    await flushQueue(q, (b) => {
      sent.push(b.id);
      if (b.id === '1') q.push(B('2'));
      return Promise.resolve();
    });
    expect(sent).toEqual(['1', '2']);
  });
});

describe('toSyncError: cosa si riprova e cosa no', () => {
  it('rete, server giù e sessione scaduta sono temporanei; un dato rifiutato no', () => {
    expect(toSyncError({ message: 'TypeError: Failed to fetch' }, 0).transient).toBe(true);
    expect(toSyncError({ message: 'boom' }, 503).transient).toBe(true);
    expect(toSyncError({ message: 'JWT expired' }, 401).transient).toBe(true);
    expect(toSyncError({ message: 'check', code: '23514' }, 400).transient).toBe(false);
  });
});
