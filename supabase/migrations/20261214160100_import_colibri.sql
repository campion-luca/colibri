-- =========================================================
-- Copia dei dati di Colibrì nelle tabelle di Luca OS.
-- Legge da `items` e non la modifica: gli originali (con note, orari, voci completate)
-- e le idee restano lì come archivio. Gli id sono gli stessi: ripeterla non crea doppioni.
-- =========================================================

-- Task e "in sospeso" → Vita personale; da comprare → Da comprare.
-- Urgenza: bassa per quelle in sospeso, media per le altre.
insert into public.todos (id, user_id, title, list, urgency, due, created_at)
select
  i.id,
  i.user_id,
  i.title,
  case when i.kind = 'buy' then 'shopping' else 'personal' end,
  case when i.kind = 'hold' then 'low' else 'medium' end,
  i.due,
  i.created_on::timestamp at time zone 'Europe/Rome'
from public.items i
where i.kind in ('todo', 'buy', 'hold') and not i.done and i.deleted_at is null
on conflict (id) do nothing;

-- Ricorrenti → Routine, solo quelle con una conversione già decisa.
-- Quelle in più giorni fissi della settimana restano fuori: le elenca la query qui sotto.
insert into public.routines (id, user_id, name, every_days, last_done)
select i.id, i.user_id, i.title, f.every_days, i.done_on
from public.items i
cross join lateral (
  select case
    when i.recur ->> 'type' = 'daily' then 1
    when i.recur ->> 'type' = 'interval' then (i.recur ->> 'every')::int
    when i.recur ->> 'type' = 'monthly' then 30
    when jsonb_array_length(i.recur -> 'days') = 1 then 7
    when jsonb_array_length(i.recur -> 'days') = 7 then 1
  end as every_days
) f
where i.kind = 'daily' and i.deleted_at is null and f.every_days is not null
on conflict (id) do nothing;

-- Riepilogo: dov'è finita ogni voce aperta.
select
  case
    when t.list = 'shopping' then 'To do · Da comprare'
    when t.id is not null then 'To do · Vita personale'
    when r.id is not null then 'Routine'
    else 'DA DECIDERE'
  end as dove,
  i.title as testo,
  case
    when r.id is not null then
      'ogni ' || r.every_days || ' gg, ultima volta ' || coalesce(to_char(r.last_done, 'DD/MM/YYYY'), 'mai')
    when t.id is not null then
      'urgenza ' || case t.urgency when 'low' then 'bassa' else 'media' end
        || coalesce(', entro ' || to_char(t.due, 'DD/MM/YYYY'), '')
    else
      'giorni ' || (
        select string_agg((array['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'])[d.value::int], ' ' order by d.value)
        from jsonb_array_elements_text(i.recur -> 'days') as d (value)
      )
  end as dettaglio,
  concat_ws(', ',
    case when i.note is not null then 'nota' end,
    case when i.due_time is not null then 'orario' end,
    case when i.times > 1 then i.times || ' volte al giorno' end,
    case when i.window_from is not null then 'fascia oraria' end
  ) as resta_in_archivio
from public.items i
left join public.todos t on t.id = i.id
left join public.routines r on r.id = i.id
where i.deleted_at is null and (i.kind = 'daily' or not i.done)
union all
select 'Archivio · Idea', d.text, null, null
from public.ideas d
where d.deleted_at is null
order by 1, 2;
