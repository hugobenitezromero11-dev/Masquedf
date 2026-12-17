import { NextResponse } from "next/server";
import { findSharedQuote } from "@/lib/quotes/shared";
import { invoicePdf, pdfFileName } from "@/lib/tools/invoice-pdf";

/** PDF del presupuesto compartido (lo descarga el cliente desde el enlace). */
export async function GET(_: Request, { params }: RouteContext<"/presupuesto/[token]/pdf">) {
  const { token } = await params;
  const quote = await findSharedQuote(token);
  if (!quote) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const pdf = await invoicePdf(quote);
  return new NextResponse(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdfFileName(quote)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
