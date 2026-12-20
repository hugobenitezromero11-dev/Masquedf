"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { num, parseQty, type Product } from "@/lib/inventory/core";
import { parseAmountToCents } from "@/lib/money";
import { subscriberAction } from "@/lib/server/action-helpers";
import { idSchema, str } from "@/lib/validation/common";

const PATHS = ["/panel/inventario", "/panel"];

const qtyOrEmpty = z.string().trim().refine((s) => s === "" || s === "0" || parseQty(s) !== null, { error: "Cantidad no válida." });

const productSchema = z.object({
  name: str(200).min(1, { error: "Escribe el nombre del producto." }),
  sku: str(60),
  price: z.string().trim().refine((s) => s === "" || parseAmountToCents(s) !== null, { error: "Precio no válido." }),
  stock: qtyOrEmpty,
  min_stock: qtyOrEmpty,
  unit: str(20),
});

export async function createProduct(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    productSchema,
    {
      name: fd.get("name") ?? "",
      sku: fd.get("sku") ?? "",
      price: fd.get("price") ?? "",
      stock: fd.get("stock") ?? "",
      min_stock: fd.get("min_stock") ?? "",
      unit: fd.get("unit") ?? "",
    },
    async (data, { repo }) => {
      const existing = await repo.list<Product>("products");
      if (existing.length >= 1000) return { ok: false, error: "Máximo 1.000 productos." };
      const key = data.name.toLocaleLowerCase("es");
      if (existing.some((p) => p.name.toLocaleLowerCase("es") === key)) {
        return { ok: false, error: "Ya tienes un producto con ese nombre.", fieldErrors: { name: "Nombre repetido." } };
      }
      const stock = data.stock ? (parseQty(data.stock) ?? 0) : 0;
      const created = await repo.insert<Product>("products", {
        name: data.name,
        sku: data.sku,
        price_cents: data.price ? (parseAmountToCents(data.price) ?? 0) : 0,
        stock,
        min_stock: data.min_stock ? (parseQty(data.min_stock) ?? 0) : 0,
        unit: data.unit || "ud",
      });
      if (stock) await repo.insert("stock_moves", { product_id: created.id, qty: stock, reason: "Stock inicial", invoice_id: null });
      return { ok: true, message: "Producto añadido." };
    },
    PATHS,
  );
}

export async function moveStock(_: ActionResult, fd: FormData) {
  const schema = z.object({
    id: idSchema,
    direction: z.enum(["entrada", "salida"]),
    qty: z.string().refine((s) => parseQty(s) !== null, { error: "Escribe una cantidad." }),
    reason: str(200),
  });
  return subscriberAction(
    fd,
    schema,
    { id: fd.get("id"), direction: fd.get("direction"), qty: fd.get("qty") ?? "", reason: fd.get("reason") ?? "" },
    async ({ id, direction, qty, reason }, { repo }) => {
      const product = await repo.get<Product>("products", id);
      if (!product) return { ok: false, error: "El producto no existe." };
      const delta = (parseQty(qty) ?? 0) * (direction === "salida" ? -1 : 1);
      await repo.insert("stock_moves", { product_id: id, qty: delta, reason: reason || (direction === "entrada" ? "Entrada" : "Salida"), invoice_id: null });
      await repo.update("products", id, { stock: num(product.stock) + delta });
      return { ok: true, message: direction === "entrada" ? "Entrada registrada." : "Salida registrada." };
    },
    PATHS,
  );
}

export async function deleteProduct(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.removeWhere("stock_moves", [{ column: "product_id", op: "eq", value: id }]);
    await repo.remove("products", id);
  }, PATHS);
}
