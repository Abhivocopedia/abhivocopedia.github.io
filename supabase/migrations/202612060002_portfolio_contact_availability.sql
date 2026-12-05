-- Portfolio contact inbox + public availability indicator.
-- Run after (or alongside) the portfolio certificate setup in the same Supabase project.
-- All objects are namespaced; this does not alter Methefit or Developer Connect data.

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from anon, authenticated;

create or replace function public.portfolio_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.portfolio_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.portfolio_is_admin() from public;
grant execute on function public.portfolio_is_admin() to anon, authenticated;

create table if not exists public.portfolio_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  email text not null check (
    char_length(btrim(email)) between 3 and 254
    and btrim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  message text not null check (char_length(btrim(message)) between 10 and 4000),
  status text not null default 'new'
    check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists portfolio_contact_messages_inbox_idx
  on public.portfolio_contact_messages(status, created_at desc);

alter table public.portfolio_contact_messages enable row level security;

revoke all on public.portfolio_contact_messages from anon, authenticated;
grant insert (name, email, message) on public.portfolio_contact_messages to anon, authenticated;
grant select, update on public.portfolio_contact_messages to authenticated;

drop policy if exists portfolio_contact_messages_public_insert
  on public.portfolio_contact_messages;
create policy portfolio_contact_messages_public_insert
  on public.portfolio_contact_messages
  for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists portfolio_contact_messages_admin_read
  on public.portfolio_contact_messages;
create policy portfolio_contact_messages_admin_read
  on public.portfolio_contact_messages
  for select
  to authenticated
  using (public.portfolio_is_admin());

drop policy if exists portfolio_contact_messages_admin_update
  on public.portfolio_contact_messages;
create policy portfolio_contact_messages_admin_update
  on public.portfolio_contact_messages
  for update
  to authenticated
  using (public.portfolio_is_admin())
  with check (public.portfolio_is_admin());

create table if not exists public.portfolio_settings (
  id smallint primary key default 1 check (id = 1),
  availability_status text not null default 'hidden'
    check (availability_status in (
      'hidden',
      'open_to_work',
      'open_to_collaborations',
      'open_to_internships',
      'open_to_freelance',
      'currently_unavailable'
    )),
  updated_at timestamptz not null default now()
);

insert into public.portfolio_settings (id, availability_status)
values (1, 'hidden')
on conflict (id) do nothing;

alter table public.portfolio_settings enable row level security;

revoke all on public.portfolio_settings from anon, authenticated;
grant select on public.portfolio_settings to anon, authenticated;
grant update (availability_status) on public.portfolio_settings to authenticated;

drop policy if exists portfolio_settings_public_read
  on public.portfolio_settings;
create policy portfolio_settings_public_read
  on public.portfolio_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists portfolio_settings_admin_update
  on public.portfolio_settings;
create policy portfolio_settings_admin_update
  on public.portfolio_settings
  for update
  to authenticated
  using (public.portfolio_is_admin())
  with check (public.portfolio_is_admin());

create or replace function public.portfolio_settings_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists portfolio_settings_updated_at
  on public.portfolio_settings;
create trigger portfolio_settings_updated_at
  before update on public.portfolio_settings
  for each row
  execute function public.portfolio_settings_set_updated_at();

-- ADMIN ACCESS
-- The certificate manager and portfolio controls share this allow-list.
-- If the admin was already added for certificates, do not run the bootstrap again.
-- Otherwise create the Auth user first, replace the email below, and run:
--
-- insert into public.portfolio_admins (user_id)
-- select id from auth.users
-- where lower(email) = lower('YOUR_ADMIN_EMAIL')
-- on conflict (user_id) do nothing;
--
-- Public visitors can submit messages but cannot read them or change their status.
-- The public availability row is readable; only an allow-listed admin can update it.
-- The public website uses only the Supabase publishable/anon key. Never put a
-- service-role or secret key in a VITE_ environment variable.
