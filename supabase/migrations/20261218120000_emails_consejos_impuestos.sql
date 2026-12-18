-- ============================================================================
-- Más emails automáticos:
-- · consejos: el segundo día después de registrarse (gastos con foto,
--   presupuestos, envío a la gestoría).
-- · impuestos_AAAA_T: recordatorio antes del plazo de cada trimestre (uno por
--   trimestre y usuario). La aplicación decide qué días se manda.
-- ============================================================================

alter table public.email_log drop constraint if exists email_log_kind_check;
alter table public.email_log add constraint email_log_kind_check
  check (kind in ('bienvenida', 'consejos', 'recordatorio', 'fin_prueba', 'cancelado') or kind ~ '^impuestos_[0-9]{4}_[1-4]$');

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
    and case
      when p_kind = 'bienvenida' then u.email_confirmed_at > now() - interval '3 days'
      when p_kind = 'consejos' then u.email_confirmed_at between now() - interval '4 days' and now() - interval '40 hours'
      when p_kind = 'recordatorio' then u.email_confirmed_at < now() - interval '24 hours'
        and u.email_confirmed_at > now() - interval '7 days'
        and s.stripe_subscription_id is null
      when p_kind = 'fin_prueba' then s.status = 'trialing'
        and s.cancel_at_period_end = false
        and s.current_period_end between now() + interval '6 hours' and now() + interval '36 hours'
      when p_kind = 'cancelado' then s.status = 'canceled'
        and s.updated_at between now() - interval '40 days' and now() - interval '30 days'
      -- Recordatorio de impuestos: a quien usa Masquedf ahora (suscrito o en prueba)
      -- o se registró hace menos de 60 días.
      when p_kind ~ '^impuestos_[0-9]{4}_[1-4]$' then coalesce(s.status in ('active', 'trialing', 'past_due'), false)
        or u.email_confirmed_at > now() - interval '60 days'
      else false
    end
  order by u.email_confirmed_at
  limit greatest(1, least(p_limit, 200));
$$;

revoke execute on function public.emails_pendientes(text, integer) from public, anon, authenticated;
grant execute on function public.emails_pendientes(text, integer) to service_role;
