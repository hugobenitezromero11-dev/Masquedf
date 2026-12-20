import type { Metadata } from "next";
import { ActionForm, SelectField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { CountUp, Rise3D } from "@/components/motion/three-d";
import { SubmitButton } from "@/components/submit-button";
import { Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { formatQty, isLow, num, stockValueCents, type Product, type StockMove } from "@/lib/inventory/core";
import { formatCents } from "@/lib/money";
import { formatDateTime } from "@/lib/time";
import { createProduct, deleteProduct, moveStock } from "./actions";

export const metadata: Metadata = { title: "Inventario" };

export default async function InventoryPage() {
  const user = await requireSubscriber("/panel/inventario");
  const repo = await getRepo(user.id);
  const [products, moves] = await Promise.all([
    repo.list<Product>("products", { orderBy: "name" }),
    repo.list<StockMove>("stock_moves", { orderBy: "created_at", ascending: false, limit: 500 }),
  ]);
  const low = products.filter(isLow);
  const names = new Map(products.map((p) => [p.id, p.name]));

  return (
    <>
      <PageHeader
        title="Inventario"
        description="Controla el stock de lo que vendes. Al facturar un producto por su nombre, se descuenta solo."
      />

      <dl className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-xs text-slate-500">Productos</dt>
          <dd className="font-display text-2xl font-bold tabular-nums"><CountUp value={products.length} format="int" /></dd>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-xs text-slate-500">Valor del stock (a precio de venta)</dt>
          <dd className="font-display text-2xl font-bold tabular-nums"><CountUp value={stockValueCents(products)} format="eur" /></dd>
        </div>
        <div className={cx("rounded-2xl p-4 ring-1", low.length ? "bg-amber-50 ring-amber-200" : "bg-emerald-50 ring-emerald-100")}>
          <dt className={cx("text-xs", low.length ? "text-amber-800" : "text-emerald-800")}>Stock bajo</dt>
          <dd className={cx("font-display text-2xl font-bold tabular-nums", low.length ? "text-amber-900" : "text-emerald-900")}><CountUp value={low.length} format="int" /></dd>
        </div>
      </dl>

      {low.length > 0 && (
        <div className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
          <strong>⚠️ Toca reponer:</strong> {low.map((p) => `${p.name} (${formatQty(num(p.stock))} ${p.unit})`).join(", ")}.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <Card>
            <h2 className="font-semibold">Nuevo producto</h2>
            <ActionForm action={createProduct} className="mt-3 grid gap-3 sm:grid-cols-2">
              <TextField name="name" label="Nombre" placeholder="Champú sólido 80 g" className="sm:col-span-2" maxLength={200} required hint="Escríbelo igual en tus facturas para que el stock se descuente solo." />
              <TextField name="price" label="Precio de venta (€)" placeholder="12,50" inputMode="decimal" hint="Sin IVA" />
              <TextField name="sku" label="Referencia (opcional)" maxLength={60} />
              <TextField name="stock" label="Stock actual" placeholder="20" inputMode="decimal" />
              <TextField name="min_stock" label="Avisarme por debajo de" placeholder="5" inputMode="decimal" />
              <TextField name="unit" label="Unidad" placeholder="ud, kg, caja…" maxLength={20} />
              <div className="sm:col-span-2">
                <SubmitButton pendingText="Añadiendo…">Añadir producto</SubmitButton>
              </div>
            </ActionForm>
          </Card>

          {moves.length > 0 && (
            <Card>
              <h2 className="font-semibold">Últimos movimientos</h2>
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {moves.slice(0, 12).map((m) => {
                  const q = num(m.qty);
                  return (
                    <li key={m.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-800">{names.get(m.product_id) ?? "Producto borrado"}</span>
                        <span className="text-xs text-slate-500">
                          {m.invoice_id ? <a href={`/panel/facturas/${m.invoice_id}`} className="underline">{m.reason}</a> : m.reason} · {formatDateTime(m.created_at)}
                        </span>
                      </span>
                      <span className={cx("shrink-0 font-semibold tabular-nums", q < 0 ? "text-red-700" : "text-emerald-700")}>
                        {q > 0 ? "+" : ""}
                        {formatQty(q)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>

        <section aria-labelledby="productos-titulo" className="min-w-0 space-y-3 xl:col-span-3">
          <h2 id="productos-titulo" className="text-lg font-semibold">Productos</h2>
          {products.length === 0 ? (
            <EmptyState>Añade los productos que vendes con su stock. Te avisaremos cuando quede poco.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {products.map((p, i) => {
                const stock = num(p.stock);
                const warn = isLow(p);
                return (
                  <Rise3D as="li" key={p.id} delay={Math.min(i, 6) * 0.05} hover={false}>
                    <Card className={cx(warn && "ring-2 ring-amber-300")}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900">{p.name}</h3>
                          <p className="text-xs text-slate-500">
                            {p.sku && <>Ref. {p.sku} · </>}
                            {formatCents(p.price_cents)} / {p.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={cx("font-display text-2xl font-bold tabular-nums", stock <= 0 ? "text-red-700" : warn ? "text-amber-700" : "text-slate-900")}>
                            {formatQty(stock)} <span className="text-sm font-medium text-slate-500">{p.unit}</span>
                          </p>
                          {warn && <p className="text-xs font-semibold text-amber-700">Stock bajo</p>}
                        </div>
                      </div>
                      <ActionForm action={moveStock} className="mt-3 space-y-2">
                        <input type="hidden" name="id" value={p.id} />
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[8rem_6rem_1fr_auto] sm:items-end">
                        <SelectField
                          name="direction"
                          label="Movimiento"
                          options={[
                            { value: "entrada", label: "Entrada" },
                            { value: "salida", label: "Salida" },
                          ]}
                        />
                        <TextField name="qty" label="Cantidad" inputMode="decimal" placeholder="1" />
                        <TextField name="reason" label="Motivo (opcional)" placeholder="Pedido al proveedor" className="col-span-2 sm:col-span-1" maxLength={200} />
                        <div className="col-span-2 sm:col-span-1">
                          <SubmitButton pendingText="…">Guardar</SubmitButton>
                        </div>
                        </div>
                      </ActionForm>
                      <div className="mt-2 text-right">
                        <InlineAction action={deleteProduct} fields={{ id: p.id }} label={`Borrar ${p.name}`} confirm="¿Borrar el producto y su historial de stock?" variant="ghost" className="px-2 py-1 text-xs text-red-700">
                          Borrar producto
                        </InlineAction>
                      </div>
                    </Card>
                  </Rise3D>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
