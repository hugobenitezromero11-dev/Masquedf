import { NextResponse } from "next/server";
import { findSharedInvoice } from "@/lib/quotes/shared";
import { invoicePdf, pdfFileName } from "@/lib/tools/invoice-pdf";
import { verifactuDeFactura } from "@/lib/verifactu/view";

/** PDF de la factura compartida (lo descarga el cliente desde el enlace). */
export async function GET(_: Request, { params }: RouteContext<"/factura/[token]/pdf">) {
  const { token } = await params;
  const invoice = await findSharedInvoice(token);
  if (!invoice) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const { qr } = await verifactuDeFactura(invoice.user_id, invoice.id);
  const pdf = await invoicePdf(invoice, { qrUrl: qr?.url });
  return new NextResponse(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdfFileName(invoice)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
