-- ============================================================================
-- Estadísticas de visitas (sin cookies ni datos personales).
--
-- Cada fila es una visita a una página pública o un clic en un botón marcado.
-- `visitor` es un resumen (hash) de IP + navegador con una sal que cambia cada
-- día: sirve para contar personas distintas en un día, pero no permite saber
-- quién es nadie ni seguirle de un día a otro. No se guarda la IP.
-- Solo el servidor (service role) puede escribir y leer.
-- ============================================================================

create table public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('view', 'click')),
  path text not null check (char_length(path) between 1 and 200),
  name text check (char_length(name) <= 60),
  ref text not null default 'directo' check (char_length(ref) <= 40),
  device text not null default 'escritorio' check (device in ('movil', 'tablet', 'escritorio')),
  visitor text not null check (char_length(visitor) = 16)
);

comment on table public.analytics_events is 'Visitas y clics anónimos para el panel de estadísticas. Solo service role.';

create index analytics_events_created_at_idx on public.analytics_events (created_at);

alter table public.analytics_events enable row level security;
revoke all on public.analytics_events from anon, authenticated;
grant select, insert, delete on public.analytics_events to service_role;

-- ----------------------------------------------------------------------------
-- Resumen para el panel: visitas, personas, orígenes, clics, registros y
-- suscripciones de los últimos p_dias días (días en hora de Madrid).
-- SECURITY DEFINER para poder contar auth.users; solo la ejecuta service_role.
-- ----------------------------------------------------------------------------
create or replace function public.estadisticas(p_dias integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with params as (
    select greatest(1, least(coalesce(p_dias, 30), 365)) as dias,
           (now() at time zone 'Europe/Madrid')::date as hoy
  ),
  rango as (
    select (hoy - (dias - 1)) as desde, hoy from params
  ),
  ev as (
    select e.*, (e.created_at at time zone 'Europe/Madrid')::date as dia
    from public.analytics_events e, rango r
    where e.created_at >= (r.desde::timestamp at time zone 'Europe/Madrid')
  ),
  dias as (
    select d::date as dia from rango r, generate_series(r.desde, r.hoy, interval '1 day') d
  ),
  usuarios as (
    select u.created_at, u.email_confirmed_at, (u.created_at at time zone 'Europe/Madrid')::date as dia
    from auth.users u
  )
  select jsonb_build_object(
    'dias', (select dias from params),
    'visitas', (select count(*) from ev where kind = 'view'),
    'personas', (select coalesce(sum(n), 0) from (select count(distinct visitor) n from ev where kind = 'view' group by dia) x),
    'porDia', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'dia', d.dia,
        'visitas', (select count(*) from ev where ev.dia = d.dia and kind = 'view'),
        'personas', (select count(distinct visitor) from ev where ev.dia = d.dia and kind = 'view'),
        'registros', (select count(*) from usuarios u where u.dia = d.dia)
      ) order by d.dia), '[]'::jsonb)
      from dias d
    ),
    'paginas', (
      select coalesce(jsonb_agg(jsonb_build_object('clave', path, 'n', n) order by n desc), '[]'::jsonb)
      from (select path, count(*) n from ev where kind = 'view' group by path order by n desc limit 10) x
    ),
    'origenes', (
      select coalesce(jsonb_agg(jsonb_build_object('clave', ref, 'n', n) order by n desc), '[]'::jsonb)
      from (select ref, count(distinct (dia, visitor)) n from ev where kind = 'view' group by ref order by n desc limit 10) x
    ),
    'clics', (
      select coalesce(jsonb_agg(jsonb_build_object('clave', name, 'n', n) order by n desc), '[]'::jsonb)
      from (select coalesce(name, '—') as name, count(distinct (dia, visitor)) n from ev where kind = 'click' group by 1 order by n desc limit 10) x
    ),
    'empezar', (select count(distinct (dia, visitor)) from ev where kind = 'click' and name like 'Empezar%'),
    'dispositivos', (
      select coalesce(jsonb_agg(jsonb_build_object('clave', device, 'n', n) order by n desc), '[]'::jsonb)
      from (select device, count(distinct (dia, visitor)) n from ev where kind = 'view' group by device) x
    ),
    'registros', jsonb_build_object(
      'total', (select count(*) from usuarios),
      'confirmados', (select count(*) from usuarios where email_confirmed_at is not null),
      'enPeriodo', (select count(*) from usuarios u, rango r where u.dia >= r.desde)
    ),
    'suscripciones', jsonb_build_object(
      'activas', (select count(*) from public.subscriptions where status in ('active', 'trialing')),
      'seCancelan', (select count(*) from public.subscriptions where status in ('active', 'trialing') and cancel_at_period_end),
      'impagadas', (select count(*) from public.subscriptions where status in ('past_due', 'unpaid')),
      'canceladas', (select count(*) from public.subscriptions where status = 'canceled')
    )
  );
$$;

revoke all on function public.estadisticas(integer) from public, anon, authenticated;
grant execute on function public.estadisticas(integer) to service_role;

-- Limpieza: las visitas de más de 400 días no hacen falta.
create or replace function public.estadisticas_limpiar()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.analytics_events where created_at < now() - interval '400 days';
$$;
revoke all on function public.estadisticas_limpiar() from public, anon, authenticated;
grant execute on function public.estadisticas_limpiar() to service_role;
