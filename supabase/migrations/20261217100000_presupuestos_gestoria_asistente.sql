-- ============================================================================
-- Presupuestos que el cliente acepta con un clic, paquete para la gestoría
-- por email y 303 con el IVA de los gastos.
--
-- · invoices.public_token: enlace público (secreto) del presupuesto.
-- · invoices.accepted_at / accepted_name: cuándo y quién lo aceptó.
-- · invoices.invoice_id: factura creada al aceptarlo.
-- · transactions.vat_rate: IVA incluido en un gasto (para el modelo 303).
-- · envios: emails que manda la app en nombre del usuario (gestoría…), para
--   poner topes. Solo el servidor (service role) lee y escribe.
-- ============================================================================

alter table public.invoices add column if not exists public_token text;
alter table public.invoices add column if not exists accepted_at timestamptz;
alter table public.invoices add column if not exists accepted_name text;
alter table public.invoices add column if not exists invoice_id uuid references public.invoices (id) on delete set null;

alter table public.invoices drop constraint if exists invoices_public_token_check;
alter table public.invoices add constraint invoices_public_token_check
  check (public_token is null or public_token ~ '^[A-Za-z0-9_-]{32}$');
alter table public.invoices drop constraint if exists invoices_accepted_name_check;
alter table public.invoices add constraint invoices_accepted_name_check
  check (accepted_name is null or char_length(accepted_name) <= 120);

create unique index if not exists invoices_public_token_idx on public.invoices (public_token) where public_token is not null;

comment on column public.invoices.public_token is 'Enlace público del presupuesto (/presupuesto/<token>). Null = no compartido.';
comment on column public.invoices.invoice_id is 'Factura creada al aceptar el presupuesto.';

alter table public.transactions add column if not exists vat_rate smallint not null default 0;
alter table public.transactions drop constraint if exists transactions_vat_rate_check;
alter table public.transactions add constraint transactions_vat_rate_check check (vat_rate in (0, 4, 10, 21));
comment on column public.transactions.vat_rate is 'IVA incluido en el importe de un gasto (0 = sin IVA o sin indicar).';

create table if not exists public.envios (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('gestoria')),
  recipient text not null check (char_length(recipient) <= 254),
  sent_at timestamptz not null default now()
);
create index if not exists envios_user_sent_idx on public.envios (user_id, sent_at desc);

comment on table public.envios is 'Emails que la app envía en nombre del usuario. Solo lo escribe el servidor.';

alter table public.envios enable row level security;
revoke all on public.envios from anon, authenticated;
grant select, insert, delete on public.envios to service_role;
