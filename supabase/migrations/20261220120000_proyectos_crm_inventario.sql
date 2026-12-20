-- ============================================================================
-- Proyectos y control de horas, CRM sencillo e inventario básico.
--
-- · projects / time_entries: horas por proyecto; al facturarlas se enlazan con
--   la factura (invoice_id) para no cobrarlas dos veces.
-- · crm_leads: oportunidades por etapas (nuevo → ganado / perdido).
-- · products / stock_moves: catálogo con stock; las facturas descuentan stock
--   cuando una línea se llama igual que un producto.
-- · team_access: accesos por enlace para la gestoría o empleados.
-- Mismo RLS que el resto de herramientas: lo propio, y con suscripción para
-- escribir.
-- ============================================================================

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  client jsonb not null default '{}'::jsonb,
  hourly_rate_cents bigint not null default 0 check (hourly_rate_cents between 0 and 100000000),
  status text not null default 'activo' check (status in ('activo', 'cerrado')),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);
create index if not exists projects_user_idx on public.projects (user_id);

create table if not exists public.time_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  day date not null,
  minutes integer not null check (minutes between 1 and 1440),
  description text not null default '' check (char_length(description) <= 300),
  invoice_id uuid references public.invoices (id) on delete set null,
  author text not null default '' check (char_length(author) <= 80),
  created_at timestamptz not null default now()
);
create index if not exists time_entries_user_idx on public.time_entries (user_id);
create index if not exists time_entries_project_idx on public.time_entries (project_id);

create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  company text not null default '' check (char_length(company) <= 160),
  email text not null default '' check (char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 40),
  stage text not null default 'nuevo' check (stage in ('nuevo', 'contactado', 'propuesta', 'ganado', 'perdido')),
  value_cents bigint not null default 0 check (value_cents between 0 and 100000000000),
  next_date date,
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_leads_user_idx on public.crm_leads (user_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  sku text not null default '' check (char_length(sku) <= 60),
  price_cents bigint not null default 0 check (price_cents between 0 and 100000000000),
  stock numeric(12, 3) not null default 0,
  min_stock numeric(12, 3) not null default 0,
  unit text not null default 'ud' check (char_length(unit) <= 20),
  created_at timestamptz not null default now()
);
create index if not exists products_user_idx on public.products (user_id);

create table if not exists public.stock_moves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  qty numeric(12, 3) not null check (qty <> 0),
  reason text not null default '' check (char_length(reason) <= 200),
  invoice_id uuid references public.invoices (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists stock_moves_user_idx on public.stock_moves (user_id);
create index if not exists stock_moves_product_idx on public.stock_moves (product_id);

-- Accesos de equipo: enlace privado (secreto de 192 bits) para la gestoría
-- (solo lectura) o un empleado (apunta horas, contactos y stock). Se usan sin
-- cuenta desde el servidor con la clave de servicio; aquí solo el dueño los
-- gestiona.
create table if not exists public.team_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  role text not null check (role in ('gestoria', 'empleado')),
  token text not null unique check (token ~ '^[A-Za-z0-9_-]{32}$'),
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists team_access_user_idx on public.team_access (user_id);

do $$
declare t text;
begin
  foreach t in array array['projects', 'time_entries', 'crm_leads', 'products', 'stock_moves', 'team_access'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('drop policy if exists "%s: leer lo propio" on public.%I', t, t);
    execute format('create policy "%s: leer lo propio" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t, t);
    execute format('drop policy if exists "%s: crear con suscripción" on public.%I', t, t);
    execute format('create policy "%s: crear con suscripción" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id and (select public.has_active_subscription()))', t, t);
    execute format('drop policy if exists "%s: cambiar con suscripción" on public.%I', t, t);
    execute format('create policy "%s: cambiar con suscripción" on public.%I for update to authenticated using ((select auth.uid()) = user_id and (select public.has_active_subscription())) with check ((select auth.uid()) = user_id)', t, t);
    execute format('drop policy if exists "%s: borrar con suscripción" on public.%I', t, t);
    execute format('create policy "%s: borrar con suscripción" on public.%I for delete to authenticated using ((select auth.uid()) = user_id and (select public.has_active_subscription()))', t, t);
    execute format('revoke truncate, references, trigger on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;
