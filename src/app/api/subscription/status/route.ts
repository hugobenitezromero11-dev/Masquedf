import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/service";
import { hasActiveAccess } from "@/lib/billing/access";
import { getPaymentGateway } from "@/lib/billing/gateway";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { paymentsMode } from "@/lib/env";

/**
 * Estado de la suscripción del usuario actual. Si llega `session_id` (vuelta
 * de Stripe Checkout) se sincroniza con Stripe en el acto, para no depender
 * de que el webhook haya llegado ya.
 */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (sessionId && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId) && paymentsMode() === "stripe") {
    try {
      await getPaymentGateway().syncCheckoutSession(sessionId, user);
    } catch (err) {
      console.error("[status] sync", err);
    }
  }
  const sub = await getSubscriptionForUser(user.id);
  return NextResponse.json(
    { active: hasActiveAccess(sub), status: sub?.status ?? null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
