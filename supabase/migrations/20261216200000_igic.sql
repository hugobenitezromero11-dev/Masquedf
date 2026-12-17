-- ============================================================================
-- IGIC (Canarias) en facturas y presupuestos.
-- · invoices.tax: impuesto indirecto del documento, 'iva' (por defecto) o 'igic'.
-- · vat_rate guarda el tipo del impuesto elegido: IVA 0/4/10/21 o IGIC 0/3/7.
-- Los documentos existentes quedan como IVA, sin cambios.
-- ============================================================================

alter table public.invoices add column if not exists tax text not null default 'iva';

alter table public.invoices drop constraint if exists invoices_tax_check;
alter table public.invoices add constraint invoices_tax_check check (tax in ('iva', 'igic'));

-- Sustituye la restricción original de vat_rate (solo tipos de IVA).
alter table public.invoices drop constraint if exists invoices_vat_rate_check;
alter table public.invoices add constraint invoices_vat_rate_check check (
  (tax = 'iva' and vat_rate in (0, 4, 10, 21))
  or (tax = 'igic' and vat_rate in (0, 3, 7))
);

comment on column public.invoices.tax is 'Impuesto indirecto: iva o igic (Canarias). vat_rate es el tipo de ese impuesto.';
