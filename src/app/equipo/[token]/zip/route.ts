import { NextResponse, type NextRequest } from "next/server";
import type { Transaction } from "@/lib/tools/finance";
import { parseQuarter } from "@/lib/tools/fiscal";
import { buildQuarterZip } from "@/lib/tools/gestoria-zip";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { findTeamAccess } from "@/lib/team/shared";
import { qrUrlsDeUsuario } from "@/lib/verifactu/view";

export const maxDuration = 60;

/** ZIP del trimestre para la gestoría desde su enlace: /equipo/{token}/zip?t=2026-4 */
export async function GET(req: NextRequest, { params }: RouteContext<"/equipo/[token]/zip">) {
  const found = await findTeamAccess((await params).token);
  if (!found || found.access.role !== "gestoria") return NextResponse.json({ error: "not_found" }, { status: 404 });
  const qt = parseQuarter(req.nextUrl.searchParams.get("t"));
  if (!qt) return NextResponse.json({ error: "bad_quarter" }, { status: 400 });
  const invoices = await found.repo.list<InvoiceRow>("invoices");
  const qrs = await qrUrlsDeUsuario(found.access.user_id, invoices.map((d) => d.id));
  const { zip, filename } = await buildQuarterZip(invoices, await found.repo.list<Transaction>("transactions"), qt, qrs);
  return new NextResponse(zip as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
