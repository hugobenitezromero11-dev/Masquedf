-- ============================================================================
-- VERI*FACTU (RD 1007/2023 y Orden HAC/1177/2024).
-- · profiles.verifactu_desde: cuándo activó el usuario la remisión a la AEAT.
-- · invoices.rectifica: factura que corrige una rectificativa {number, issue_date}.
-- · verifactu_registros: registros de alta y anulación, encadenados por huella.
--   Solo los escribe el servidor (clave de servicio); el usuario solo los lee.
--   La restricción única (user_id, huella_anterior) impide bifurcar la cadena.
--   invoice_id no lleva clave foránea: el registro se conserva aunque la
--   factura desaparezca.
-- ============================================================================

alter table public.profiles add column if not exists verifactu_desde timestamptz;
alter table public.invoices add column if not exists rectifica jsonb;

create table if not exists public.verifactu_registros (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  invoice_id uuid not null,
  tipo text not null check (tipo in ('alta', 'anulacion')),
  nif_emisor text not null,
  nombre_emisor text not null,
  num_serie text not null,
  fecha_expedicion date not null,
  tipo_factura text check (tipo_factura in ('F1', 'F2', 'R1')),
  cuota_total_cents bigint not null default 0,
  importe_total_cents bigint not null default 0,
  huella_anterior text not null,
  anterior jsonb,
  fecha_hora_gen text not null,
  huella text not null check (huella ~ '^[0-9A-F]{64}$'),
  factura jsonb,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'correcto', 'aceptado_errores', 'incorrecto')),
  csv text,
  error text,
  intentos integer not null default 0,
  enviado_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, huella_anterior)
);

create index if not exists verifactu_registros_invoice_idx on public.verifactu_registros (user_id, invoice_id);
create index if not exists verifactu_registros_pendientes_idx on public.verifactu_registros (estado, user_id, id) where estado = 'pendiente';

alter table public.verifactu_registros enable row level security;

drop policy if exists "verifactu: leer los propios" on public.verifactu_registros;
create policy "verifactu: leer los propios" on public.verifactu_registros
  for select to authenticated using (user_id = (select auth.uid()));

revoke insert, update, delete on public.verifactu_registros from anon, authenticated;

-- Los campos del registro no cambian nunca; solo el estado del envío.
create or replace function public.verifactu_registro_inmutable() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.user_id, new.invoice_id, new.tipo, new.nif_emisor, new.num_serie, new.fecha_expedicion,
      new.tipo_factura, new.cuota_total_cents, new.importe_total_cents, new.huella_anterior,
      new.fecha_hora_gen, new.huella)
     is distinct from
     (old.user_id, old.invoice_id, old.tipo, old.nif_emisor, old.num_serie, old.fecha_expedicion,
      old.tipo_factura, old.cuota_total_cents, old.importe_total_cents, old.huella_anterior,
      old.fecha_hora_gen, old.huella) then
    raise exception 'Un registro VERI*FACTU no se puede modificar';
  end if;
  return new;
end $$;

drop trigger if exists verifactu_registro_inmutable on public.verifactu_registros;
create trigger verifactu_registro_inmutable before update on public.verifactu_registros
  for each row execute function public.verifactu_registro_inmutable();

comment on table public.verifactu_registros is 'Registros de facturación VERI*FACTU (alta y anulación) encadenados por huella SHA-256.';
