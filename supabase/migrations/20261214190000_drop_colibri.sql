-- =========================================================
-- Via le tabelle del gioco di Colibrì, confermato il 14 dicembre 2026.
-- ELIMINA DATI: storico degli eventi, riepiloghi dei giorni, pause, notifiche e XP.
-- `items` e `ideas` restano come archivio (note, orari, idee, voci completate).
-- Senza `cascade`: se qualcos'altro dipendesse da queste tabelle, si ferma senza cambiare niente.
-- =========================================================
drop function if exists public.apply_xp(jsonb);
drop function if exists public.commit_rollover(date, date, jsonb, jsonb, jsonb);

drop table if exists
  public.events,
  public.day_history,
  public.pauses,
  public.push_subscriptions,
  public.notif_sent;

-- punti e ultimo giorno calcolato dal gioco
alter table public.profiles
  drop column if exists xp,
  drop column if exists last_date;

-- Riepilogo: le tabelle rimaste. Devono essere 11.
select
  case when c.relname in ('items', 'ideas') then 'Archivio di Colibrì' else 'Luca OS' end as di_chi,
  c.relname as tabella
from pg_catalog.pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
order by 1, 2;
