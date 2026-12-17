import { NextResponse } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { invoicePdf, pdfFileName } from "@/lib/tools/invoice-pdf";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { idSchema } from "@/lib/validation/common";
import { verifactuDeFactura } from "@/lib/verifactu/view";

/** PDF de una factura o presupuesto propio. */
export async function GET(_: Request, { params }: RouteContext<"/api/facturas/[id]/pdf">) {
  const access = await getSubscriberOrNull();
  if (access.status !== "ok") return NextResponse.json({ error: access.status }, { status: access.status === "unauthenticated" ? 401 : 402 });
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const doc = await (await getRepo(access.user.id)).get<InvoiceRow>("invoices", id.data);
  if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const { qr } = await verifactuDeFactura(access.user.id, doc.id);
  return new NextResponse((await invoicePdf(doc, { qrUrl: qr?.url })) as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdfFileName(doc)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
