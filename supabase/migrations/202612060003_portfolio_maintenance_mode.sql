-- Portfolio-wide maintenance mode.
-- Safe to run more than once. Uses the existing portfolio admin allow-list.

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
    select 1 from public.portfolio_admins where user_id = auth.uid()
  );
$$;

revoke all on function public.portfolio_is_admin() from public;
grant execute on function public.portfolio_is_admin() to anon, authenticated;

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
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_settings
  add column if not exists maintenance_mode boolean not null default false;

insert into public.portfolio_settings (id, availability_status, maintenance_mode)
values (1, 'hidden', false)
on conflict (id) do nothing;

alter table public.portfolio_settings enable row level security;

revoke all on public.portfolio_settings from anon, authenticated;
grant select on public.portfolio_settings to anon, authenticated;
grant update (availability_status, maintenance_mode)
  on public.portfolio_settings to authenticated;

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

-- Maintenance is disabled by default. Only a user in portfolio_admins can change it.
