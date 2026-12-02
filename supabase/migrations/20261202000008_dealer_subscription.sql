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
