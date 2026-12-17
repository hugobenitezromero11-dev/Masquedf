import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/service";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { getRepo } from "@/lib/data/repo";
import type { Transaction } from "@/lib/tools/finance";
import { parseQuarter } from "@/lib/tools/fiscal";
import { buildQuarterZip } from "@/lib/tools/gestoria-zip";
import { qrUrlsDeUsuario } from "@/lib/verifactu/view";
import type { InvoiceRow } from "@/lib/tools/invoice";

export const maxDuration = 60;

/** ZIP del trimestre para la gestoría: /api/gestoria?t=2026-4 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!hasActiveAccess(await getSubscriptionForUser(user.id))) return NextResponse.json({ error: "subscription_required" }, { status: 402 });
  const qt = parseQuarter(req.nextUrl.searchParams.get("t"));
  if (!qt) return NextResponse.json({ error: "bad_quarter" }, { status: 400 });
  const repo = await getRepo(user.id);
  const invoices = await repo.list<InvoiceRow>("invoices");
  const qrs = await qrUrlsDeUsuario(user.id, invoices.map((d) => d.id));
  const { zip, filename } = await buildQuarterZip(invoices, await repo.list<Transaction>("transactions"), qt, qrs);
  return new NextResponse(zip as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
