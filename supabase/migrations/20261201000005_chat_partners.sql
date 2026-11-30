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
