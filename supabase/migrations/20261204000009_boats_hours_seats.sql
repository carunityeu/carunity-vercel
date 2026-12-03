-- Boat listings: engine hours and seats (the listing form has these fields).
alter table public.boats add column if not exists mileage double precision;
alter table public.boats add column if not exists seats integer;
comment on column public.boats.mileage is 'Моточасы';
comment on column public.boats.seats is 'Мест';
