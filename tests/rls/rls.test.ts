import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  TEST_EMAIL_DOMAIN,
  TEST_EMAIL_PREFIX,
  admin,
  deleteLeftoverTestUsers,
  publicClient,
} from './env.ts';

/*
 * Row Level Security sul progetto vero: due utenti temporanei, il secondo non deve
 * leggere né scrivere niente del primo. Creati con la secret key ed email già
 * confermata (nessuna email inviata), cancellati alla fine anche se un test fallisce.
 * Si lancia solo con `npm run test:rls`.
 */

interface TestUser {
  id: string;
  db: ReturnType<typeof publicClient>;
}

const createdIds: string[] = [];
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());
const dayBefore = (d: string, n: number) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() - n);
  return x.toISOString().slice(0, 10);
};
const yesterday = dayBefore(today, 1);

async function makeUser(): Promise<TestUser> {
  const email = `${TEST_EMAIL_PREFIX}${randomUUID()}${TEST_EMAIL_DOMAIN}`;
  const password = `${randomUUID()}Aa1!`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  createdIds.push(data.user.id);
  const db = publicClient();
  const signIn = await db.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, db };
}

let A: TestUser;
let B: TestUser;
const ids = { item: randomUUID(), idea: randomUUID() };

beforeAll(async () => {
  A = await makeUser();
  B = await makeUser();
});

afterAll(async () => {
  // pulizia anche se qualcosa è fallito: utenti cancellati, i dati vanno in cascata
  for (const id of createdIds) await admin.auth.admin.deleteUser(id);
  await deleteLeftoverTestUsers();
});

describe('archivio di Colibrì: items e ideas', () => {
  beforeAll(async () => {
    const item = await A.db
      .from('items')
      .insert({ id: ids.item, kind: 'todo', title: 'Segreto di A', created_on: today });
    expect(item.error).toBeNull();
    const idea = await A.db
      .from('ideas')
      .insert({ id: ids.idea, text: 'Idea di A', created_on: today });
    expect(idea.error).toBeNull();
  });

  it('il primo rilegge, il secondo non vede niente, senza login è chiuso', async () => {
    const anon = publicClient();
    for (const t of ['items', 'ideas']) {
      expect((await A.db.from(t).select('id')).data, t).toHaveLength(1);
      const other = await B.db.from(t).select('*');
      expect(other.error, t).toBeNull();
      expect(other.data, t).toEqual([]);
      expect((await anon.from(t).select('*')).error, t).not.toBeNull();
    }
  });

  it('il secondo non modifica, non cancella e non inserisce a nome del primo', async () => {
    const upd = await B.db
      .from('items')
      .update({ title: 'preso!' })
      .eq('id', ids.item)
      .select('id');
    expect(upd.data).toEqual([]);
    const over = await B.db
      .from('items')
      .upsert({ id: ids.item, kind: 'todo', title: 'preso!', created_on: today });
    expect(over.error).not.toBeNull();
    const del = await B.db.from('ideas').delete().eq('id', ids.idea).select('id');
    expect(del.data).toEqual([]);
    const asA = await B.db
      .from('items')
      .insert({ user_id: A.id, kind: 'todo', title: 'intruso', created_on: today });
    expect(asA.error).not.toBeNull();
    // per il primo è tutto come prima
    const still = await A.db.from('items').select('title');
    expect(still.data).toEqual([{ title: 'Segreto di A' }]);
    expect((await A.db.from('ideas').select('id')).data).toHaveLength(1);
  });
});

describe('profilo', () => {
  it('si crea da solo al primo accesso, e ognuno vede solo il suo', async () => {
    expect((await A.db.from('profiles').select('id')).data).toEqual([{ id: A.id }]);
    expect((await B.db.from('profiles').select('id')).data).toEqual([{ id: B.id }]);
    expect((await publicClient().from('profiles').select('id')).error).not.toBeNull();
  });

  it('"Nascondi dopo" si cambia solo sul proprio', async () => {
    const mine = await A.db
      .from('profiles')
      .update({ hide_done_after_days: 14 })
      .eq('id', A.id)
      .select('id');
    expect(mine.data).toHaveLength(1);
    const other = await B.db
      .from('profiles')
      .update({ hide_done_after_days: 30 })
      .eq('id', A.id)
      .select('id');
    expect(other.data).toEqual([]);
  });
});

describe('le tabelle del gioco non ci sono più', () => {
  it('nemmeno per il proprietario', async () => {
    for (const t of ['events', 'day_history', 'pauses', 'push_subscriptions', 'notif_sent']) {
      expect((await A.db.from(t).select('*')).error, t).not.toBeNull();
    }
    expect((await A.db.rpc('apply_xp', { evs: [] })).error).not.toBeNull();
  });
});

describe('Luca OS: ogni tabella è solo del suo proprietario', () => {
  const TABLES = [
    'topics',
    'todos',
    'budget_entries',
    'supplies',
    'routines',
    'timings',
    'timing_sets',
    'timing_set_items',
  ];
  const own = {
    topic: randomUUID(),
    todo: randomUUID(),
    supply: randomUUID(),
    routine: randomUUID(),
    timing: randomUUID(),
    set: randomUUID(),
  };
  const month = `${today.slice(0, 7)}-01`;
  const supply = (name: string) => ({
    id: own.supply,
    name,
    pack_size: 800,
    left_qty: 800,
    left_on: today,
    daily_use: 200,
    unit: 'g',
    topic_id: null,
  });

  beforeAll(async () => {
    const writes = [
      await A.db.rpc('save_topics', {
        p_rows: [{ id: own.topic, name: 'Igiene', color: '#1E6FD0', position: 0 }],
      }),
      await A.db
        .from('todos')
        .insert({ id: own.todo, title: 'Segreto di A', list: 'work', urgency: 'high' }),
      await A.db.rpc('save_budget', {
        p_rows: [
          {
            id: randomUUID(),
            kind: 'fixed',
            name: 'Affitto',
            amount: 600,
            first_month: month,
            last_month: null,
            position: 0,
          },
        ],
      }),
      await A.db.rpc('save_supplies', { p_rows: [{ ...supply('Riso'), topic_id: own.topic }] }),
      await A.db.rpc('save_routines', {
        p_rows: [
          {
            id: own.routine,
            name: 'Lenzuola',
            every_days: 14,
            last_done: yesterday,
            topic_id: own.topic,
          },
        ],
      }),
      await A.db.rpc('save_timings', {
        p_timings: [{ id: own.timing, name: 'Macchina', minutes: 12, position: 0 }],
        p_sets: [{ id: own.set, name: 'Palestra', position: 0, timing_ids: [own.timing] }],
      }),
    ];
    for (const w of writes) expect(w.error).toBeNull();
  });

  it('il primo rilegge tutto, il secondo non vede niente, senza login è chiuso', async () => {
    const anon = publicClient();
    for (const t of TABLES) {
      const mine = await A.db.from(t).select('*');
      expect(mine.error, t).toBeNull();
      expect(mine.data?.length, t).toBeGreaterThan(0);
      const other = await B.db.from(t).select('*');
      expect(other.error, t).toBeNull();
      expect(other.data, t).toEqual([]);
      expect((await anon.from(t).select('*')).error, t).not.toBeNull();
    }
  });

  it('il secondo non scrive, non cancella e non sovrascrive i dati del primo', async () => {
    const asA = await B.db
      .from('todos')
      .insert({ user_id: A.id, title: 'intruso', list: 'work', urgency: 'low' });
    expect(asA.error).not.toBeNull();
    const del = await B.db.from('todos').delete().eq('id', own.todo).select('id');
    expect(del.data).toEqual([]);
    const over = await B.db.rpc('save_supplies', { p_rows: [supply('preso!')] });
    expect(over.error).not.toBeNull();
    const gone = await B.db.rpc('save_supplies', { p_rows: [], p_deleted: [own.supply] });
    expect(gone.error).toBeNull();
    const still = await A.db.from('supplies').select('name').eq('id', own.supply).single();
    expect(still.data).toEqual({ name: 'Riso' });
    // nemmeno collegandosi a un macro-argomento altrui
    const link = await B.db
      .from('routines')
      .insert({ name: 'x', every_days: 1, topic_id: own.topic });
    expect(link.error).not.toBeNull();
  });

  it('"Salva" è tutto o niente: una riga non valida annulla anche le eliminazioni', async () => {
    const bad = await A.db.rpc('save_routines', {
      p_rows: [{ id: randomUUID(), name: 'rotta', every_days: 0, last_done: null, topic_id: null }],
      p_deleted: [own.routine],
    });
    expect(bad.error).not.toBeNull();
    const still = await A.db.from('routines').select('name');
    expect(still.data).toEqual([{ name: 'Lenzuola' }]);
  });
});
