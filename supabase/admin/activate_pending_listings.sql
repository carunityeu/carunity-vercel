-- Listings no longer wait for moderation: make the ones still marked pending / rejected live.
-- Run once in Supabase → SQL Editor.
update public.cars set status = 'active' where status in ('pending', 'rejected');
select status, count(*) from public.cars group by status;
