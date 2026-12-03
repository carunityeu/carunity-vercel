-- CarUnity: всё, что нужно выполнить в Supabase → SQL Editor (декабрь 2026). Можно запускать повторно.

-- ===== 20261126000004_delete_account.sql =====
-- "Delete account" in the account settings.
-- The signed-in user deletes their own account: their listings, favourites, saved searches,
-- view history and notifications go with it, the profile is removed by the foreign key, and
-- other records keep no link to the person (created_by_id is set to null by the existing keys).
-- Dealership owners cannot delete themselves here (the salon, its listings and team would be
-- left without an owner): the function refuses and the site asks them to write to support.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
  mail text := public.auth_email();
begin
  if uid is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if exists (select 1 from public.dealers d where lower(d.owner_email) = mail) then
    raise exception 'dealer_owner' using errcode = 'P0001';
  end if;

  delete from public.favorites      where created_by_id = uid or lower(user_email) = mail;
  delete from public.saved_searches where created_by_id = uid or lower(user_email) = mail;
  delete from public.view_history   where created_by_id = uid or lower(user_email) = mail;
  delete from public.notifications  where created_by_id = uid or lower(user_email) = mail;
  delete from public.cars           where (created_by_id = uid or lower(created_by) = mail) and dealer_id is null;

  delete from auth.users where id = uid; -- profile goes with it (on delete cascade)
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ===== 20261201000005_chat_partners.sql =====
-- Names and avatars of the people you chat with (Messages page).
-- public_profiles hides e-mails, but chats are keyed by e-mail, so this returns the name only for
-- e-mails you actually have a conversation with — nobody can look up an arbitrary address.
create or replace function public.chat_partners()
returns table (email text, full_name text, avatar text, dealer_id text)
language sql stable security definer set search_path = public as $$
  with mine as (
    select distinct case when lower(m.sender_email) = public.auth_email()
                         then lower(m.receiver_email) else lower(m.sender_email) end as email
    from public.messages m
    where lower(m.sender_email) = public.auth_email() or lower(m.receiver_email) = public.auth_email()
  )
  select p.email, p.full_name, p.avatar, p.dealer_id
  from public.profiles p join mine on mine.email = lower(p.email);
$$;

revoke all on function public.chat_partners() from public, anon;
grant execute on function public.chat_partners() to authenticated;

-- ===== 20261202000006_storage_media.sql =====
-- Хранилище файлов: фото объявлений, рекламные баннеры, логотипы, аватары, вложения.
-- Бакет публичный на чтение; писать можно только в свою папку <id пользователя>/...,
-- администраторы — куда угодно.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 15728640,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif','image/svg+xml','application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_read on storage.objects;
create policy media_read on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists media_insert_own on storage.objects;
create policy media_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists media_update_own on storage.objects;
create policy media_update_own on storage.objects for update to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists media_delete_own on storage.objects;
create policy media_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ===== 20261202000007_report_form.sql =====
-- Форма «Пожаловаться»: имя жалобщика и отметка «сообщаю добросовестно».
-- Жалобы гостей сохраняет серверная функция /api/report (service-role), она же шлёт письмо «жалоба получена».
alter table public.reports add column if not exists reporter_name text;
alter table public.reports add column if not exists good_faith boolean not null default false;
comment on column public.reports.reporter_name is 'Имя жалобщика';
comment on column public.reports.good_faith is 'Жалобщик подтвердил, что сообщает добросовестно';

-- Anyone (guests too) can file a report from the listing page; only pending, good-faith reports,
-- and nobody but admins can read them back.
drop policy if exists public_report_insert on public.reports;
create policy public_report_insert on public.reports for insert to anon, authenticated
  with check (
    status = 'pending' and good_faith = true
    and target_type in ('car', 'vehicle', 'user', 'dealer', 'motorcycle', 'truck', 'bus', 'boat', 'special', 'motorhome', 'trailer')
    and reason in ('fraud', 'wrong_info', 'duplicate', 'sold', 'inappropriate', 'other')
    and char_length(coalesce(description, '')) <= 2500
    and reporter_email is not null and char_length(reporter_email) <= 200
  );

-- ===== 20261202000008_dealer_subscription.sql =====
-- Раздел «Подписка» в кабинете дилера: период оплаты и автопродление.
-- Владелец салона может выключить/включить автопродление сам; тариф, срок и период меняет только сервер/админ.
alter table public.dealers add column if not exists subscription_period text default 'month';
alter table public.dealers add column if not exists auto_renew boolean not null default true;
alter table public.dealers add column if not exists auto_renew_changed_at timestamptz;
comment on column public.dealers.subscription_period is 'enum: month|year — период оплаты тарифа';
comment on column public.dealers.auto_renew is 'Продлевать тариф автоматически в конце периода';

create or replace function public.protect_dealer() returns trigger
language plpgsql as $$
begin
  if public.is_service_role() or public.is_admin() then return new; end if;
  new.owner_email := old.owner_email; new.subscription_type := old.subscription_type;
  new.subscription_until := old.subscription_until; new.subscription_period := old.subscription_period;
  new.is_verified := old.is_verified;
  new.rating := old.rating; new.reviews_count := old.reviews_count; new.custom_pricing := old.custom_pricing;
  if new.auto_renew is distinct from old.auto_renew then new.auto_renew_changed_at := now();
  else new.auto_renew_changed_at := old.auto_renew_changed_at; end if;
  return new;
end $$;

-- ===== 20261204000009_boats_hours_seats.sql =====
-- Boat listings: engine hours and seats (the listing form has these fields).
alter table public.boats add column if not exists mileage double precision;
alter table public.boats add column if not exists seats integer;
comment on column public.boats.mileage is 'Моточасы';
comment on column public.boats.seats is 'Мест';

-- ===== объявления без модерации =====
update public.cars set status = 'active' where status in ('pending', 'rejected');

select 'готово' as result;
