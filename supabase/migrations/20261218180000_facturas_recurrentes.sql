-- ============================================================================
-- Facturas recurrentes: una factura «plantilla» que se vuelve a emitir sola
-- cada mes, trimestre o año (cuotas, mantenimientos, alquileres…).
--
-- · El usuario las crea, pausa y borra desde el panel (RLS: lo propio y con
--   suscripción para escribir, como el resto de herramientas).
-- · El cron del Worker (cada hora) emite las que tocan con la clave de
--   servicio y avanza next_date.
-- ============================================================================

create table if not exists public.recurring_invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source_invoice_id uuid not null references public.invoices (id) on delete cascade,
  frequency text not null check (frequency in ('mensual', 'trimestral', 'anual')),
  next_date date not null,
  anchor_day smallint not null check (anchor_day between 1 and 31),
  active boolean not null default true,
  send_email boolean not null default false,
  runs integer not null default 0 check (runs >= 0),
  last_invoice_id uuid references public.invoices (id) on delete set null,
  last_run_at timestamptz,
  last_error text check (last_error is null or char_length(last_error) <= 500),
  created_at timestamptz not null default now()
);

create unique index if not exists recurring_invoices_source_idx on public.recurring_invoices (source_invoice_id);
create index if not exists recurring_invoices_user_idx on public.recurring_invoices (user_id);
create index if not exists recurring_invoices_due_idx on public.recurring_invoices (next_date) where active;

comment on table public.recurring_invoices is 'Facturas que se emiten solas cada mes, trimestre o año copiando una factura plantilla.';

alter table public.recurring_invoices enable row level security;
revoke all on public.recurring_invoices from anon;

drop policy if exists "recurring_invoices: leer lo propio" on public.recurring_invoices;
create policy "recurring_invoices: leer lo propio" on public.recurring_invoices for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "recurring_invoices: crear con suscripción" on public.recurring_invoices;
create policy "recurring_invoices: crear con suscripción" on public.recurring_invoices for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.has_active_subscription()));
drop policy if exists "recurring_invoices: cambiar con suscripción" on public.recurring_invoices;
create policy "recurring_invoices: cambiar con suscripción" on public.recurring_invoices for update to authenticated
  using ((select auth.uid()) = user_id and (select public.has_active_subscription()))
  with check ((select auth.uid()) = user_id);
drop policy if exists "recurring_invoices: borrar con suscripción" on public.recurring_invoices;
create policy "recurring_invoices: borrar con suscripción" on public.recurring_invoices for delete to authenticated
  using ((select auth.uid()) = user_id and (select public.has_active_subscription()));

revoke truncate, references, trigger on public.recurring_invoices from anon, authenticated;
grant select, insert, update, delete on public.recurring_invoices to authenticated;
grant select, insert, update, delete on public.recurring_invoices to service_role;
