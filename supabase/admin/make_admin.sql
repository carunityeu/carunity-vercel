-- Give an existing account the admin role (admin panel /x9-admin and admin rights in the database).
-- Run in Supabase → SQL Editor. The account must already be registered.
update public.profiles set role = 'admin' where lower(email) = 'dealer-test@carunity.eu';

-- Check: one row with role = admin
select email, role, user_type from public.profiles where lower(email) = 'dealer-test@carunity.eu';
