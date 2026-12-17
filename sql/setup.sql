-- Run once in the Supabase SQL editor of the project used by this site (a NEW project is fine and recommended).
-- Creates: the list of apps (public can read the published ones), and the list of admins (the only people who can change anything).

create table if not exists public.apps (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 80),
  description   text not null default '' check (char_length(description) <= 400),
  version       text not null default '' check (char_length(version) <= 40),
  windows_url        text check (windows_url        is null or windows_url        ~ '^https://[^ ]+$'),
  mac_arm_url        text check (mac_arm_url        is null or mac_arm_url        ~ '^https://[^ ]+$'),
  mac_intel_url      text check (mac_intel_url      is null or mac_intel_url      ~ '^https://[^ ]+$'),
  linux_deb_url      text check (linux_deb_url      is null or linux_deb_url      ~ '^https://[^ ]+$'),
  linux_appimage_url text check (linux_appimage_url is null or linux_appimage_url ~ '^https://[^ ]+$'),
  instructions  text not null default '' check (char_length(instructions) <= 4000),
  published     boolean not null default true,
  sort_order    integer not null default 100,
  updated_at    timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.apps   enable row level security;
alter table public.admins enable row level security;

-- Anyone (no login) can read the published apps.
drop policy if exists "public reads published apps" on public.apps;
create policy "public reads published apps" on public.apps for select using (published);

-- Admins can read everything and change everything.
drop policy if exists "admins read all apps" on public.apps;
create policy "admins read all apps" on public.apps for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins insert apps" on public.apps;
create policy "admins insert apps" on public.apps for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins update apps" on public.apps;
create policy "admins update apps" on public.apps for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins delete apps" on public.apps;
create policy "admins delete apps" on public.apps for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- A signed-in person can only see whether they themselves are an admin.
drop policy if exists "see own admin row" on public.admins;
create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

-- Table permissions (newer Supabase projects do not grant these automatically). The row rules above still decide who sees what.
grant usage on schema public to anon, authenticated;
grant select on public.apps to anon;
grant select, insert, update, delete on public.apps to authenticated;
grant select on public.admins to authenticated;

-- First app (Clockwork). Replace the links with the real ones from the release, or edit it later in the admin screen.
insert into public.apps (name, description, version, instructions, sort_order)
select 'Clockwork', 'Time and screenshot tracking that keeps working offline and syncs when your internet is back.', '0.1.0',
'Windows: run the .exe. If Windows says "Windows protected your PC", click More info, then Run anyway.
macOS: open the .dmg, drag Clockwork to Applications, then right-click the app, Open, Open. Allow Screen Recording when asked, then restart the app.
Linux: sudo apt install ./Clockwork-*.deb  (or make the AppImage executable and run it).
Sign in with your Clockwork account.', 10
where not exists (select 1 from public.apps where name = 'Clockwork');

-- "Require the latest version" switch. app_key tells the desktop app which row is its own.
alter table public.apps add column if not exists app_key text unique;
alter table public.apps add column if not exists force_update boolean not null default false;
update public.apps set app_key = 'clockwork'
where id = (select id from public.apps where name = 'Clockwork' order by sort_order limit 1)
  and not exists (select 1 from public.apps where app_key = 'clockwork');

-- AFTER you create the admin user (Authentication -> Users -> Add user, with email + password), make it an admin:
--   insert into public.admins (user_id) select id from auth.users where email = 'ADMIN-EMAIL-HERE';
