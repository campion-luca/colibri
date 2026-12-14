-- Copia di sicurezza delle tabelle di Colibrì: una riga sola, con tutto in formato JSON.
-- Non modifica niente. Va fatta prima di eliminare le tabelle del gioco.
select jsonb_build_object(
  'esportato_il', now(),
  'profiles', (select jsonb_agg(to_jsonb(t)) from public.profiles t),
  'items', (select jsonb_agg(to_jsonb(t)) from public.items t),
  'ideas', (select jsonb_agg(to_jsonb(t)) from public.ideas t),
  'events', (select jsonb_agg(to_jsonb(t)) from public.events t),
  'day_history', (select jsonb_agg(to_jsonb(t)) from public.day_history t),
  'pauses', (select jsonb_agg(to_jsonb(t)) from public.pauses t),
  'push_subscriptions', (select jsonb_agg(to_jsonb(t)) from public.push_subscriptions t),
  'notif_sent', (select jsonb_agg(to_jsonb(t)) from public.notif_sent t)
) as colibri;
