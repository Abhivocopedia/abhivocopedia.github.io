-- Abhivocopedia portfolio certificate manager.
-- Intended for the existing Methefit Supabase project.
-- Uses isolated portfolio_* objects and a dedicated private Storage bucket.
-- This migration does not modify Methefit or Developer Connect tables.

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  issuer text not null check (char_length(issuer) between 1 and 180),
  category text not null default 'Technology' check (char_length(category) between 1 and 80),
  issue_date date not null,
  description text check (description is null or char_length(description) <= 1000),
  verification_url text check (
    verification_url is null or verification_url ~* '^https?://'
  ),
  file_path text not null unique,
  file_name text not null,
  file_mime_type text not null check (
    file_mime_type in ('application/pdf', 'image/png', 'image/jpeg')
  ),
  file_size bigint not null check (file_size > 0 and file_size <= 20971520),
  status text not null default 'draft' check (status in ('draft', 'published')),
  display_order integer not null default 0 check (display_order between 0 and 999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_certificates_public_order_idx
  on public.portfolio_certificates(status, display_order, issue_date desc);

alter table public.portfolio_admins enable row level security;
alter table public.portfolio_certificates enable row level security;

revoke all on public.portfolio_admins from anon, authenticated;
revoke all on public.portfolio_certificates from anon, authenticated;
grant select on public.portfolio_certificates to anon, authenticated;
grant insert, update, delete on public.portfolio_certificates to authenticated;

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

drop policy if exists portfolio_certificates_read_published_or_admin
  on public.portfolio_certificates;
create policy portfolio_certificates_read_published_or_admin
  on public.portfolio_certificates
  for select
  to anon, authenticated
  using (status = 'published' or public.portfolio_is_admin());

drop policy if exists portfolio_certificates_insert_admin
  on public.portfolio_certificates;
create policy portfolio_certificates_insert_admin
  on public.portfolio_certificates
  for insert
  to authenticated
  with check (public.portfolio_is_admin());

drop policy if exists portfolio_certificates_update_admin
  on public.portfolio_certificates;
create policy portfolio_certificates_update_admin
  on public.portfolio_certificates
  for update
  to authenticated
  using (public.portfolio_is_admin())
  with check (public.portfolio_is_admin());

drop policy if exists portfolio_certificates_delete_admin
  on public.portfolio_certificates;
create policy portfolio_certificates_delete_admin
  on public.portfolio_certificates
  for delete
  to authenticated
  using (public.portfolio_is_admin());

create or replace function public.portfolio_certificates_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists portfolio_certificates_updated_at
  on public.portfolio_certificates;
create trigger portfolio_certificates_updated_at
  before update on public.portfolio_certificates
  for each row
  execute function public.portfolio_certificates_set_updated_at();

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'portfolio-certificates',
  'portfolio-certificates',
  false,
  20971520,
  array['application/pdf', 'image/png', 'image/jpeg']
)
on conflict (id) do nothing;

drop policy if exists portfolio_certificate_files_read_published_or_admin
  on storage.objects;
create policy portfolio_certificate_files_read_published_or_admin
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'portfolio-certificates'
    and (
      public.portfolio_is_admin()
      or exists (
        select 1
        from public.portfolio_certificates c
        where c.file_path = name
          and c.status = 'published'
      )
    )
  );

drop policy if exists portfolio_certificate_files_insert_admin
  on storage.objects;
create policy portfolio_certificate_files_insert_admin
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-certificates'
    and public.portfolio_is_admin()
  );

drop policy if exists portfolio_certificate_files_update_admin
  on storage.objects;
create policy portfolio_certificate_files_update_admin
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'portfolio-certificates'
    and public.portfolio_is_admin()
  )
  with check (
    bucket_id = 'portfolio-certificates'
    and public.portfolio_is_admin()
  );

drop policy if exists portfolio_certificate_files_delete_admin
  on storage.objects;
create policy portfolio_certificate_files_delete_admin
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'portfolio-certificates'
    and public.portfolio_is_admin()
  );

-- ADMIN BOOTSTRAP
-- 1. Create your administrator user in Supabase Dashboard > Authentication > Users.
-- 2. Replace the email below and run this insert once in the SQL Editor:
--
-- insert into public.portfolio_admins (user_id)
-- select id from auth.users where lower(email) = lower('YOUR_ADMIN_EMAIL')
-- on conflict (user_id) do nothing;
--
-- Do not enable public sign-ups. Do not expose a service-role/secret key in Vite.
