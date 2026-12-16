import { strToU8, zipSync } from "fflate";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/service";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { getRepo } from "@/lib/data/repo";
import type { Transaction } from "@/lib/tools/finance";
import { quarterPack, type Quarter } from "@/lib/tools/gestoria";
import type { InvoiceRow } from "@/lib/tools/invoice";

/** ZIP del trimestre para la gestoría: /api/gestoria?t=2026-4 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!hasActiveAccess(await getSubscriptionForUser(user.id))) return NextResponse.json({ error: "subscription_required" }, { status: 402 });
  const m = /^(\d{4})-([1-4])$/.exec(req.nextUrl.searchParams.get("t") ?? "");
  if (!m) return NextResponse.json({ error: "bad_quarter" }, { status: 400 });
  const qt: Quarter = { year: Number(m[1]), q: Number(m[2]) as Quarter["q"] };
  const repo = await getRepo(user.id);
  const files = quarterPack(await repo.list<InvoiceRow>("invoices"), await repo.list<Transaction>("transactions"), qt);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, text]) => [name, strToU8(text)])));
  return new NextResponse(zip as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="masquedf-gestoria-${qt.q}T-${qt.year}.zip"`,
      "Cache-Control": "private, no-store",
    },
  });
}
