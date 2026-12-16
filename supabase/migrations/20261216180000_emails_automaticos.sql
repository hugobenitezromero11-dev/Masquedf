-- ============================================================================
-- Emails automáticos: bienvenida, recordatorio a quien no empezó la prueba,
-- aviso antes de que acabe la prueba y mensaje a quien canceló.
-- · email_log: qué email se ha mandado ya a cada usuario (uno de cada tipo).
-- · profiles.emails_opt_out: el usuario se dio de baja de estos emails.
-- Solo el servidor (service role) lee y escribe.
-- ============================================================================

alter table public.profiles add column if not exists emails_opt_out boolean not null default false;

create table if not exists public.email_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bienvenida', 'recordatorio', 'fin_prueba', 'cancelado')),
  sent_at timestamptz not null default now(),
  primary key (user_id, kind)
);

comment on table public.email_log is 'Emails automáticos ya enviados. Solo lo escribe el servidor.';

alter table public.email_log enable row level security;
revoke all on public.email_log from anon, authenticated;
grant select, insert, update, delete on public.email_log to service_role;

-- Usuarios a los que toca mandar un email de cierto tipo.
create or replace function public.emails_pendientes(p_kind text, p_limit integer default 50)
returns table (user_id uuid, email text, extra jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text,
    case when p_kind = 'fin_prueba' then jsonb_build_object(
      'facturas', (select count(*) from public.invoices i where i.user_id = u.id),
      'tareas', (select count(*) from public.tasks t where t.user_id = u.id),
      'notas', (select count(*) from public.notes n where n.user_id = u.id),
      'movimientos', (select count(*) from public.transactions x where x.user_id = u.id),
      'fin', s.current_period_end
    ) else '{}'::jsonb end
  from auth.users u
  left join public.subscriptions s on s.user_id = u.id
  left join public.profiles p on p.id = u.id
  where u.email is not null
    and u.email_confirmed_at is not null
    and u.deleted_at is null
    and coalesce(p.emails_opt_out, false) = false
    and not exists (select 1 from public.email_log l where l.user_id = u.id and l.kind = p_kind)
    and case p_kind
      when 'bienvenida' then u.email_confirmed_at > now() - interval '3 days'
      when 'recordatorio' then u.email_confirmed_at < now() - interval '24 hours'
        and u.email_confirmed_at > now() - interval '7 days'
        and s.stripe_subscription_id is null
      when 'fin_prueba' then s.status = 'trialing'
        and s.cancel_at_period_end = false
        and s.current_period_end between now() + interval '6 hours' and now() + interval '36 hours'
      when 'cancelado' then s.status = 'canceled'
        and s.updated_at between now() - interval '40 days' and now() - interval '30 days'
      else false
    end
  order by u.email_confirmed_at
  limit greatest(1, least(p_limit, 200));
$$;

revoke execute on function public.emails_pendientes(text, integer) from public, anon, authenticated;
grant execute on function public.emails_pendientes(text, integer) to service_role;
