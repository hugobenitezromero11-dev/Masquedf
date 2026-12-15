-- Asistente IA: contador de uso por persona y día, para poner topes y
-- controlar el gasto. No se guardan las conversaciones, solo cuántos
-- mensajes y tokens se han usado.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  mensajes integer not null default 0 check (mensajes >= 0),
  tokens_entrada bigint not null default 0 check (tokens_entrada >= 0),
  tokens_salida bigint not null default 0 check (tokens_salida >= 0),
  primary key (user_id, dia)
);

comment on table public.ai_usage is 'Uso del asistente IA por persona y día (sin contenido). Solo service role.';

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select, insert, update, delete on public.ai_usage to service_role;

-- Reserva un mensaje si la persona no ha llegado a sus topes de hoy y del mes
-- (hora de Madrid). Atómica: un bloqueo por usuario evita pasarse con
-- peticiones simultáneas.
create or replace function public.ia_reservar(p_user uuid, p_max_dia integer, p_max_mes integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoy date := (now() at time zone 'Europe/Madrid')::date;
  v_dia integer;
  v_mes integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('ia:' || p_user::text, 0));

  select coalesce(sum(mensajes), 0) into v_mes
  from public.ai_usage
  where user_id = p_user and dia >= date_trunc('month', v_hoy)::date;

  select coalesce(max(mensajes), 0) into v_dia
  from public.ai_usage
  where user_id = p_user and dia = v_hoy;

  if v_dia >= p_max_dia or v_mes >= p_max_mes then
    return jsonb_build_object('ok', false, 'dia', v_dia, 'mes', v_mes);
  end if;

  insert into public.ai_usage (user_id, dia, mensajes)
  values (p_user, v_hoy, 1)
  on conflict (user_id, dia) do update set mensajes = public.ai_usage.mensajes + 1;

  return jsonb_build_object('ok', true, 'dia', v_dia + 1, 'mes', v_mes + 1);
end;
$$;

-- Anota los tokens gastados. Si la respuesta falló, devuelve el mensaje
-- reservado para que no cuente.
create or replace function public.ia_anotar(p_user uuid, p_entrada integer, p_salida integer, p_devolver boolean)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_usage
  set tokens_entrada = tokens_entrada + greatest(p_entrada, 0),
      tokens_salida = tokens_salida + greatest(p_salida, 0),
      mensajes = case when p_devolver then greatest(mensajes - 1, 0) else mensajes end
  where user_id = p_user and dia = (now() at time zone 'Europe/Madrid')::date;
$$;

-- Resumen para el panel de estadísticas.
create or replace function public.ia_resumen(p_dias integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'mensajes', coalesce(sum(mensajes), 0),
    'personas', count(distinct user_id) filter (where mensajes > 0),
    'tokensEntrada', coalesce(sum(tokens_entrada), 0),
    'tokensSalida', coalesce(sum(tokens_salida), 0)
  )
  from public.ai_usage
  where dia > (now() at time zone 'Europe/Madrid')::date - greatest(1, least(p_dias, 365));
$$;

revoke all on function public.ia_reservar(uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.ia_anotar(uuid, integer, integer, boolean) from public, anon, authenticated;
revoke all on function public.ia_resumen(integer) from public, anon, authenticated;
grant execute on function public.ia_reservar(uuid, integer, integer) to service_role;
grant execute on function public.ia_anotar(uuid, integer, integer, boolean) to service_role;
grant execute on function public.ia_resumen(integer) to service_role;
