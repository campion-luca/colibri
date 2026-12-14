-- =========================================================
-- Ultima copia da Colibrì, da lanciare subito prima di pubblicare Luca OS.
-- Aggiunge le voci arrivate nella vecchia app dopo la prima importazione, con le stesse
-- regole. Da `items` legge soltanto. Le voci già presenti in Luca OS non si toccano: se
-- nella vecchia app sono cambiate, il riepilogo le elenca e si sistemano a mano.
-- È una query sola: o riesce tutta, o non cambia niente.
-- =========================================================
with
recent as (
  select
    i.*,
    case
      when i.kind <> 'daily' then null
      when i.recur ->> 'type' = 'daily' then 1
      when i.recur ->> 'type' = 'interval' then (i.recur ->> 'every')::int
      when i.recur ->> 'type' = 'monthly' then 30
      when jsonb_array_length(i.recur -> 'days') = 1 then 7
      when jsonb_array_length(i.recur -> 'days') = 7 then 1
    end as every_days
  from public.items i
  -- la prima importazione è di poco dopo. `updated_at` lo scrive il server: comprende anche
  -- le voci create prima senza rete e arrivate dopo
  where i.updated_at > timestamptz '2026-12-14 16:14:00+01'
),
new_todos as (
  insert into public.todos (id, user_id, title, list, urgency, due, created_at)
  select
    i.id,
    i.user_id,
    i.title,
    case when i.kind = 'buy' then 'shopping' else 'personal' end,
    case when i.kind = 'hold' then 'low' else 'medium' end,
    i.due,
    i.created_on::timestamp at time zone 'Europe/Rome'
  from recent i
  where i.kind in ('todo', 'buy', 'hold') and not i.done and i.deleted_at is null
  on conflict (id) do nothing
  returning id, list, urgency, due
),
new_routines as (
  insert into public.routines (id, user_id, name, every_days, last_done)
  select i.id, i.user_id, i.title, i.every_days, i.done_on
  from recent i
  where i.every_days is not null and i.deleted_at is null
  on conflict (id) do nothing
  returning id, every_days, last_done
),
report as (
  select
    case
      when nt.list = 'shopping' then '1. Aggiunta · Da comprare'
      when nt.id is not null then '1. Aggiunta · Vita personale'
      when nr.id is not null then '1. Aggiunta · Routine'
      when t.done_on is null and i.deleted_at is not null then '2. Da togliere a mano: eliminata nella vecchia app'
      when t.done_on is null and i.done then '2. Da spuntare a mano: completata nella vecchia app'
      when t.done_on is null and (t.title <> i.title or t.due is distinct from i.due)
        then '2. Da correggere a mano: cambiata nella vecchia app'
      when i.kind = 'daily' and i.every_days is null and i.deleted_at is null and r.id is null
        then '3. Da decidere: routine in più giorni della settimana'
    end as esito,
    i.title as voce,
    case
      when nr.id is not null then
        'ogni ' || nr.every_days || ' gg, ultima volta ' || coalesce(to_char(nr.last_done, 'DD/MM/YYYY'), 'mai')
      when i.kind = 'daily' then
        'giorni ' || (
          select string_agg((array['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'])[d.value::int], ' ' order by d.value)
          from jsonb_array_elements_text(i.recur -> 'days') as d (value)
        )
      else
        concat_ws(', ',
          'urgenza ' || case nt.urgency when 'low' then 'bassa' when 'medium' then 'media' end,
          'entro ' || to_char(i.due, 'DD/MM/YYYY'),
          case when t.title <> i.title then 'in Luca OS: ' || t.title end
        )
    end as dettaglio
  from recent i
  left join new_todos nt on nt.id = i.id
  left join new_routines nr on nr.id = i.id
  -- com'erano prima di questa query
  left join public.todos t on t.id = i.id
  left join public.routines r on r.id = i.id
  where nt.id is not null or nr.id is not null or t.id is not null or i.kind = 'daily'
)
select esito, voce, dettaglio from report where esito is not null
union all
-- c'è sempre, anche se non c'era niente da copiare
select '4. Fatto', 'voci aggiunte: ' || ((select count(*) from new_todos) + (select count(*) from new_routines)), null
order by 1, 2;
