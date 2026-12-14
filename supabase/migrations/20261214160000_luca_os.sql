-- =========================================================
-- Luca OS · tabelle dei moduli
-- Solo aggiunte: le tabelle di Colibrì non si toccano, e la vecchia app continua
-- a funzionare finché è online. Ogni riga è del suo proprietario (RLS).
-- =========================================================

-- ---------- macro-argomenti (Igiene, Cibo…) ----------
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  position int not null default 0,
  -- serve alle chiavi esterne qui sotto: si collega solo un argomento dello stesso utente
  unique (id, user_id)
);

-- ---------- to do ----------
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  list text not null check (list in ('work', 'shopping', 'personal')),
  urgency text not null check (urgency in ('high', 'medium', 'low')),
  due date,
  -- prezzo facoltativo, solo per "Da comprare"
  price numeric(10, 2) check (price >= 0),
  -- giorno di completamento; null = aperta
  done_on date,
  created_at timestamptz not null default now(),
  check (price is null or list = 'shopping')
);

-- ---------- budget ----------
-- Una voce vale nel mese M se first_month <= M e (last_month è null o last_month >= M).
-- Entrate e variabili valgono un mese solo; le fisse da un mese in poi, finché non si
-- chiudono: così cambiarne una non altera i mesi passati. I mesi sono il loro giorno 1.
create table public.budget_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('income', 'fixed', 'variable')),
  name text not null check (char_length(name) between 1 and 200),
  amount numeric(10, 2) not null check (amount >= 0),
  first_month date not null check (extract(day from first_month) = 1),
  last_month date check (extract(day from last_month) = 1),
  position int not null default 0,
  check (last_month is null or last_month >= first_month),
  check (kind = 'fixed' or (last_month is not null and last_month = first_month))
);

-- ---------- scorte ----------
-- Rimasto di oggi = left_qty - daily_use × giorni passati da left_on (mai sotto zero).
create table public.supplies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  pack_size numeric(12, 3) not null check (pack_size > 0),
  left_qty numeric(12, 3) not null check (left_qty >= 0),
  left_on date not null,
  daily_use numeric(12, 3) not null check (daily_use >= 0),
  unit text not null check (char_length(unit) between 1 and 20),
  topic_id uuid,
  foreign key (topic_id, user_id) references public.topics (id, user_id)
    on delete set null (topic_id)
);

-- ---------- routine ----------
-- Prossima data = last_done + every_days; last_done null = mai fatta, quindi da fare oggi.
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 500),
  every_days int not null check (every_days between 1 and 3650),
  last_done date,
  topic_id uuid,
  foreign key (topic_id, user_id) references public.topics (id, user_id)
    on delete set null (topic_id)
);

-- ---------- tempi: misure singole e combinazioni ----------
create table public.timings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  minutes int not null check (minutes between 1 and 10000),
  position int not null default 0,
  unique (id, user_id)
);

create table public.timing_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  position int not null default 0,
  unique (id, user_id)
);

create table public.timing_set_items (
  set_id uuid not null,
  timing_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  primary key (set_id, timing_id),
  foreign key (set_id, user_id) references public.timing_sets (id, user_id) on delete cascade,
  foreign key (timing_id, user_id) references public.timings (id, user_id) on delete cascade
);

-- ---------- impostazioni: "Nascondi le to do completate dopo" (null = Mai) ----------
alter table public.profiles
  add column hide_done_after_days int check (hide_done_after_days in (14, 30, 90));
grant update (hide_done_after_days) on public.profiles to authenticated;

create index topics_user_idx on public.topics (user_id);
create index todos_user_idx on public.todos (user_id);
create index budget_entries_user_idx on public.budget_entries (user_id);
create index supplies_user_idx on public.supplies (user_id);
create index routines_user_idx on public.routines (user_id);
create index timings_user_idx on public.timings (user_id);
create index timing_sets_user_idx on public.timing_sets (user_id);
create index timing_set_items_user_idx on public.timing_set_items (user_id);

-- =========================================================
-- Row Level Security: solo il proprietario legge e scrive
-- =========================================================
alter table public.topics enable row level security;
alter table public.todos enable row level security;
alter table public.budget_entries enable row level security;
alter table public.supplies enable row level security;
alter table public.routines enable row level security;
alter table public.timings enable row level security;
alter table public.timing_sets enable row level security;
alter table public.timing_set_items enable row level security;

create policy "topics: i propri" on public.topics
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "todos: le proprie" on public.todos
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "budget_entries: le proprie" on public.budget_entries
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "supplies: le proprie" on public.supplies
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "routines: le proprie" on public.routines
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "timings: le proprie" on public.timings
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "timing_sets: le proprie" on public.timing_sets
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "timing_set_items: le proprie" on public.timing_set_items
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.topics, public.todos, public.budget_entries, public.supplies,
  public.routines, public.timings, public.timing_sets, public.timing_set_items
  from anon, authenticated;
grant select, insert, update, delete on public.topics, public.todos, public.budget_entries,
  public.supplies, public.routines, public.timings, public.timing_sets, public.timing_set_items
  to authenticated;

-- =========================================================
-- "Salva" della modalità Modifica: righe tolte e righe nuove o cambiate in una sola
-- transazione, o tutto o niente. Girano con i permessi di chi chiama, quindi con la RLS.
-- =========================================================
create function public.save_topics(p_rows jsonb, p_deleted uuid[] default '{}')
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.topics where id = any (p_deleted);
  insert into public.topics (id, name, color, position)
  select r.id, r.name, r.color, r.position
  from jsonb_to_recordset(p_rows) as r (id uuid, name text, color text, position int)
  on conflict (id) do update
    set name = excluded.name, color = excluded.color, position = excluded.position;
end;
$$;

create function public.save_budget(p_rows jsonb, p_deleted uuid[] default '{}')
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.budget_entries where id = any (p_deleted);
  insert into public.budget_entries (id, kind, name, amount, first_month, last_month, position)
  select r.id, r.kind, r.name, r.amount, r.first_month, r.last_month, r.position
  from jsonb_to_recordset(p_rows) as r (
    id uuid, kind text, name text, amount numeric, first_month date, last_month date, position int
  )
  on conflict (id) do update
    set kind = excluded.kind, name = excluded.name, amount = excluded.amount,
        first_month = excluded.first_month, last_month = excluded.last_month,
        position = excluded.position;
end;
$$;

create function public.save_supplies(p_rows jsonb, p_deleted uuid[] default '{}')
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.supplies where id = any (p_deleted);
  insert into public.supplies (id, name, pack_size, left_qty, left_on, daily_use, unit, topic_id)
  select r.id, r.name, r.pack_size, r.left_qty, r.left_on, r.daily_use, r.unit, r.topic_id
  from jsonb_to_recordset(p_rows) as r (
    id uuid, name text, pack_size numeric, left_qty numeric, left_on date, daily_use numeric,
    unit text, topic_id uuid
  )
  on conflict (id) do update
    set name = excluded.name, pack_size = excluded.pack_size, left_qty = excluded.left_qty,
        left_on = excluded.left_on, daily_use = excluded.daily_use, unit = excluded.unit,
        topic_id = excluded.topic_id;
end;
$$;

create function public.save_routines(p_rows jsonb, p_deleted uuid[] default '{}')
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.routines where id = any (p_deleted);
  insert into public.routines (id, name, every_days, last_done, topic_id)
  select r.id, r.name, r.every_days, r.last_done, r.topic_id
  from jsonb_to_recordset(p_rows) as r (
    id uuid, name text, every_days int, last_done date, topic_id uuid
  )
  on conflict (id) do update
    set name = excluded.name, every_days = excluded.every_days,
        last_done = excluded.last_done, topic_id = excluded.topic_id;
end;
$$;

-- p_sets: [{ id, name, position, timing_ids: [uuid, …] }]
create function public.save_timings(
  p_timings jsonb,
  p_sets jsonb,
  p_deleted_timings uuid[] default '{}',
  p_deleted_sets uuid[] default '{}'
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.timing_sets where id = any (p_deleted_sets);
  delete from public.timings where id = any (p_deleted_timings);

  insert into public.timings (id, name, minutes, position)
  select r.id, r.name, r.minutes, r.position
  from jsonb_to_recordset(p_timings) as r (id uuid, name text, minutes int, position int)
  on conflict (id) do update
    set name = excluded.name, minutes = excluded.minutes, position = excluded.position;

  insert into public.timing_sets (id, name, position)
  select r.id, r.name, r.position
  from jsonb_to_recordset(p_sets) as r (id uuid, name text, position int)
  on conflict (id) do update set name = excluded.name, position = excluded.position;

  -- le misure di una combinazione si riscrivono da capo
  delete from public.timing_set_items
  where set_id in (select r.id from jsonb_to_recordset(p_sets) as r (id uuid));
  insert into public.timing_set_items (set_id, timing_id)
  select distinct r.id, t.value::uuid
  from jsonb_to_recordset(p_sets) as r (id uuid, timing_ids jsonb)
  cross join lateral jsonb_array_elements_text(r.timing_ids) as t (value);
end;
$$;

revoke execute on function
  public.save_topics(jsonb, uuid[]),
  public.save_budget(jsonb, uuid[]),
  public.save_supplies(jsonb, uuid[]),
  public.save_routines(jsonb, uuid[]),
  public.save_timings(jsonb, jsonb, uuid[], uuid[])
  from public, anon;
grant execute on function
  public.save_topics(jsonb, uuid[]),
  public.save_budget(jsonb, uuid[]),
  public.save_supplies(jsonb, uuid[]),
  public.save_routines(jsonb, uuid[]),
  public.save_timings(jsonb, jsonb, uuid[], uuid[])
  to authenticated;

-- =========================================================
-- Macro-argomenti iniziali
-- =========================================================
insert into public.topics (user_id, name, color, position)
select u.id, v.name, v.color, v.position
from auth.users u
cross join (values ('Igiene', '#1E6FD0', 0), ('Cibo', '#E0568F', 1)) as v (name, color, position);
