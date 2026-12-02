-- Форма «Пожаловаться»: имя жалобщика и отметка «сообщаю добросовестно».
-- Жалобы гостей сохраняет серверная функция /api/report (service-role), она же шлёт письмо «жалоба получена».
alter table public.reports add column if not exists reporter_name text;
alter table public.reports add column if not exists good_faith boolean not null default false;
comment on column public.reports.reporter_name is 'Имя жалобщика';
comment on column public.reports.good_faith is 'Жалобщик подтвердил, что сообщает добросовестно';
