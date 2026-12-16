-- ============================================================================
-- Invitaciones: «Invita a 3 amigos y llévate un 50 % de descuento».
--
-- · referral_codes: el código personal de cada usuario (enlace /i/CODIGO) y
--   cuándo se le aplicó el descuento en Stripe.
-- · referrals: quién invitó a quién. Un usuario solo puede haber sido invitado
--   una vez. Solo cuentan los invitados que han CONFIRMADO su email.
-- Solo el servidor (service role) escribe; cada usuario puede leer lo suyo.
-- ============================================================================

create table public.referral_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z2-9]{6,12}$'),
  reward_applied_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.referral_codes is 'Código de invitación de cada usuario. Solo lo escribe el servidor.';

create table public.referrals (
  referred_id uuid primary key references auth.users (id) on delete cascade,
  referrer_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (referred_id <> referrer_id)
);

comment on table public.referrals is 'Quién invitó a quién. Solo lo escribe el servidor.';

create index referrals_referrer_id_idx on public.referrals (referrer_id);

alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;

create policy "referral_codes: leer el propio"
  on public.referral_codes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "referrals: leer los propios"
  on public.referrals for select to authenticated
  using ((select auth.uid()) = referrer_id);

revoke all on public.referral_codes, public.referrals from anon, authenticated;
grant select on public.referral_codes, public.referrals to authenticated;
grant select, insert, update, delete on public.referral_codes, public.referrals to service_role;

-- ----------------------------------------------------------------------------
-- Cuántos invitados de un usuario han confirmado su email.
-- SECURITY DEFINER para poder mirar auth.users; solo la ejecuta service_role.
-- ----------------------------------------------------------------------------
create or replace function public.invitaciones_confirmadas(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.referrals r
  join auth.users u on u.id = r.referred_id
  where r.referrer_id = p_user
    and u.email_confirmed_at is not null;
$$;

revoke execute on function public.invitaciones_confirmadas(uuid) from public, anon, authenticated;
grant execute on function public.invitaciones_confirmadas(uuid) to service_role;
