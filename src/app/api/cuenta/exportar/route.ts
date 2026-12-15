import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/service";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { ALL_TABLES, getRepo } from "@/lib/data/repo";
import { todayISO } from "@/lib/time";

/**
 * Derecho de acceso y portabilidad (RGPD arts. 15 y 20): descarga en JSON de
 * todos los datos del usuario. Funciona también sin suscripción activa.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const repo = await getRepo(user.id);
  const data: Record<string, unknown> = {};
  for (const table of ALL_TABLES) data[table] = await repo.list(table);
  const sub = await getSubscriptionForUser(user.id);
  const body = JSON.stringify(
    {
      exportado: new Date().toISOString(),
      cuenta: { id: user.id, email: user.email },
      suscripcion: sub && {
        estado: sub.status,
        fin_del_periodo: sub.current_period_end,
        cancelada_al_final: sub.cancel_at_period_end,
      },
      datos: data,
    },
    null,
    2,
  );
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="masquedf-mis-datos-${todayISO()}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
