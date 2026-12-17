-- Run once in the Supabase SQL editor (safe to run again).
-- "Require the latest version" switch. app_key tells the desktop app which row is its own.
alter table public.apps add column if not exists app_key text unique;
alter table public.apps add column if not exists force_update boolean not null default false;
update public.apps set app_key = 'clockwork'
where id = (select id from public.apps where name = 'Clockwork' order by sort_order limit 1)
  and not exists (select 1 from public.apps where app_key = 'clockwork');
