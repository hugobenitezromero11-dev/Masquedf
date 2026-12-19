import { NextResponse, type NextRequest } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { claimLetterFileName, claimLetterPdf } from "@/lib/reminders/letter";
import { todayISO } from "@/lib/time";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { idSchema } from "@/lib/validation/common";

/** Carta de reclamación en PDF de una factura propia (?empresa=1 si el cliente es empresa o autónomo). */
export async function GET(request: NextRequest, { params }: RouteContext<"/api/facturas/[id]/reclamacion">) {
  const access = await getSubscriberOrNull();
  if (access.status !== "ok") return NextResponse.json({ error: access.status }, { status: access.status === "unauthenticated" ? 401 : 402 });
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const doc = await (await getRepo(access.user.id)).get<InvoiceRow>("invoices", id.data);
  if (!doc || doc.kind !== "factura") return NextResponse.json({ error: "not_found" }, { status: 404 });
  const pdf = await claimLetterPdf(doc, { business: request.nextUrl.searchParams.get("empresa") === "1", today: todayISO() });
  const name = claimLetterFileName(doc);
  return new NextResponse(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name.replace(/[^\x20-\x7e]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
