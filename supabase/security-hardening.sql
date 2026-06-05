-- ADMM security hardening for Supabase linter warnings.
-- IMPORTANT:
-- 1. Replace the email below with the current admin email before running.
-- 2. Run this in the Supabase SQL Editor.

begin;

-- Bootstrap the current administrator so the new RLS policies do not lock you out.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('TROQUE_PELO_EMAIL_ADMIN_ATUAL');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where auth.users.id = auth.uid()
      and coalesce(auth.users.raw_app_meta_data->>'role', '') = 'admin'
  );
$$;

drop policy if exists "Authenticated can manage site sections" on public.site_sections;
create policy "Authenticated can manage site sections"
on public.site_sections for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Authenticated can manage schedules" on public.service_schedules;
create policy "Authenticated can manage schedules"
on public.service_schedules for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Authenticated can manage devotionals" on public.devotionals;
create policy "Authenticated can manage devotionals"
on public.devotionals for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Authenticated can manage gallery photos" on public.gallery_photos;
create policy "Authenticated can manage gallery photos"
on public.gallery_photos for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Authenticated can manage prayer requests" on public.prayer_requests;
create policy "Authenticated can manage prayer requests"
on public.prayer_requests for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Public buckets do not need a broad SELECT/listing policy for public object URLs.
drop policy if exists "Public can read ADMM uploads" on storage.objects;

commit;

-- Supabase Dashboard manual step:
-- Auth > Password Security > enable leaked password protection.
