-- ============================================================================
-- Masquedf · esquema inicial
--
-- Reglas de seguridad (Row Level Security):
--   · Cada usuario solo puede LEER sus propias filas.
--   · Solo puede CREAR, CAMBIAR o BORRAR sus filas si tiene una suscripción
--     activa (además de la comprobación que ya hace el servidor).
--   · La tabla de suscripciones solo la escribe el servidor con la clave
--     secreta (service role, que se salta RLS); los usuarios solo la leen.
--   · El rol anónimo no tiene acceso a ninguna tabla.
-- ============================================================================

-- ── Perfiles ────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Un perfil por usuario, creado automáticamente al registrarse.';

alter table public.profiles enable row level security;

create policy "profiles: leer el propio"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- ── Suscripciones (sincronizadas desde los webhooks de Stripe) ──────────────

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  price_id text,
  updated_at timestamptz not null default now()
);

comment on table public.subscriptions is 'Estado de la suscripción de Stripe. Solo la escribe el servidor (service role).';

alter table public.subscriptions enable row level security;

create policy "subscriptions: leer la propia"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

-- Defensa extra: aunque no hay políticas de escritura, retiramos el permiso.
revoke insert, update, delete, truncate on public.subscriptions from anon, authenticated;

-- Eventos de Stripe ya procesados (para no aplicar dos veces el mismo webhook).
create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

alter table public.stripe_events enable row level security;
revoke all on public.stripe_events from anon, authenticated;

-- ¿Tiene el usuario actual una suscripción que da acceso?
create function public.has_active_subscription()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.subscriptions s
    where s.user_id = (select auth.uid())
      and s.status in ('active', 'trialing')
  );
$$;

revoke execute on function public.has_active_subscription() from public, anon;
grant execute on function public.has_active_subscription() to authenticated;

-- ── Herramientas ────────────────────────────────────────────────────────────

-- Tareas
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  notes text not null default '' check (char_length(notes) <= 2000),
  due_date date,
  remind_at timestamptz,
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta')),
  done boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now()
);
create index tasks_user_id_idx on public.tasks (user_id);

-- Hábitos y sus días cumplidos
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index habits_user_id_idx on public.habits (user_id);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id uuid not null,
  day date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, day),
  -- El hábito tiene que ser del mismo usuario.
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
create index habit_logs_user_id_idx on public.habit_logs (user_id);

-- Facturas y presupuestos
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('factura', 'presupuesto')),
  number text not null check (char_length(number) between 1 and 40),
  issue_date date not null,
  due_date date,
  issuer jsonb not null,
  client jsonb not null,
  lines jsonb not null check (jsonb_typeof(lines) = 'array'),
  vat_rate smallint not null check (vat_rate in (0, 4, 10, 21)),
  irpf_rate smallint not null check (irpf_rate in (0, 7, 15, 19)),
  notes text not null default '' check (char_length(notes) <= 2000),
  subtotal_cents bigint not null,
  vat_cents bigint not null,
  irpf_cents bigint not null,
  total_cents bigint not null,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'pagada', 'anulada', 'aceptado', 'rechazado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, number)
);

-- Movimientos (ingresos y gastos)
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('ingreso', 'gasto')),
  amount_cents bigint not null check (amount_cents > 0),
  category text not null check (char_length(category) <= 60),
  date date not null,
  description text not null default '' check (char_length(description) <= 200),
  created_at timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions (user_id, date desc);

-- Inversiones
create table public.investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  ticker text not null default '' check (char_length(ticker) <= 20),
  quantity numeric(20, 6) not null check (quantity > 0),
  buy_price_cents bigint not null check (buy_price_cents > 0),
  current_price_cents bigint not null check (current_price_cents > 0),
  price_updated_at timestamptz,
  created_at timestamptz not null default now()
);
create index investments_user_id_idx on public.investments (user_id);

-- Notas
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  body text not null default '' check (char_length(body) <= 20000),
  tags text[] not null default '{}' check (cardinality(tags) <= 10),
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_user_id_idx on public.notes (user_id);

-- Citas
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes between 5 and 1440),
  location text not null default '' check (char_length(location) <= 200),
  notes text not null default '' check (char_length(notes) <= 2000),
  remind_minutes integer check (remind_minutes between 0 and 10080),
  created_at timestamptz not null default now()
);
create index appointments_user_starts_idx on public.appointments (user_id, starts_at);

-- ── Políticas comunes de las herramientas ──────────────────────────────────

do $$
declare
  t text;
begin
  foreach t in array array['tasks', 'habits', 'habit_logs', 'invoices', 'transactions', 'investments', 'notes', 'appointments']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);

    -- Leer: siempre lo propio (también sin suscripción, para poder exportar los datos).
    execute format(
      'create policy "%1$s: leer lo propio" on public.%1$I for select to authenticated
         using ((select auth.uid()) = user_id)', t);

    -- Escribir: solo lo propio y con suscripción activa.
    execute format(
      'create policy "%1$s: crear con suscripción" on public.%1$I for insert to authenticated
         with check ((select auth.uid()) = user_id and (select public.has_active_subscription()))', t);
    execute format(
      'create policy "%1$s: cambiar con suscripción" on public.%1$I for update to authenticated
         using ((select auth.uid()) = user_id and (select public.has_active_subscription()))
         with check ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "%1$s: borrar con suscripción" on public.%1$I for delete to authenticated
         using ((select auth.uid()) = user_id and (select public.has_active_subscription()))', t);
  end loop;
end;
$$;

revoke all on public.profiles from anon;
revoke insert, update, delete, truncate on public.profiles from authenticated;
