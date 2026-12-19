-- ============================================================================
-- Reclamar facturas impagadas: recordatorios automáticos al cliente cuando una
-- factura vence sin pagar (1, 7 y 15 días después del vencimiento).
--
-- · El usuario los activa, pausa o quita en cada factura (RLS: lo propio y con
--   suscripción para escribir, como el resto de herramientas).
-- · El cron del Worker (cada hora) envía los que tocan con la clave de
--   servicio, avanza `sent` y `next_date`, y los apaga si la factura se paga.
-- ============================================================================

create table if not exists public.invoice_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  active boolean not null default true,
  -- Avisos ya enviados (0 a 3).
  sent smallint not null default 0 check (sent between 0 and 3),
  -- Día en que toca el siguiente aviso.
  next_date date not null,
  last_sent_at timestamptz,
  last_error text check (last_error is null or char_length(last_error) <= 500),
  created_at timestamptz not null default now()
);

create unique index if not exists invoice_reminders_invoice_idx on public.invoice_reminders (invoice_id);
create index if not exists invoice_reminders_user_idx on public.invoice_reminders (user_id);
create index if not exists invoice_reminders_due_idx on public.invoice_reminders (next_date) where active;

comment on table public.invoice_reminders is 'Recordatorios automáticos de pago para facturas vencidas sin cobrar.';

alter table public.invoice_reminders enable row level security;
revoke all on public.invoice_reminders from anon;

drop policy if exists "invoice_reminders: leer lo propio" on public.invoice_reminders;
create policy "invoice_reminders: leer lo propio" on public.invoice_reminders for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "invoice_reminders: crear con suscripción" on public.invoice_reminders;
create policy "invoice_reminders: crear con suscripción" on public.invoice_reminders for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.has_active_subscription()));
drop policy if exists "invoice_reminders: cambiar con suscripción" on public.invoice_reminders;
create policy "invoice_reminders: cambiar con suscripción" on public.invoice_reminders for update to authenticated
  using ((select auth.uid()) = user_id and (select public.has_active_subscription()))
  with check ((select auth.uid()) = user_id);
drop policy if exists "invoice_reminders: borrar con suscripción" on public.invoice_reminders;
create policy "invoice_reminders: borrar con suscripción" on public.invoice_reminders for delete to authenticated
  using ((select auth.uid()) = user_id and (select public.has_active_subscription()));

revoke truncate, references, trigger on public.invoice_reminders from anon, authenticated;
grant select, insert, update, delete on public.invoice_reminders to authenticated;
grant select, insert, update, delete on public.invoice_reminders to service_role;
