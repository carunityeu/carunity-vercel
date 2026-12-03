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
