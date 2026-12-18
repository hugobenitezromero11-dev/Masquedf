"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, ButtonLink, Spinner } from "./ui";

/**
 * Tras volver de Stripe consulta el estado cada 1,5 s y entra al panel en
 * cuanto la suscripción está activa, sin que el usuario tenga que recargar.
 */
export function CheckoutWaiter({ sessionId }: { sessionId: string | null }) {
  const router = useRouter();
  const [state, setState] = useState<"waiting" | "slow" | "error">("waiting");

  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    async function tick() {
      tries++;
      try {
        const qs = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
        const res = await fetch(`/api/subscription/status${qs}`, { cache: "no-store" });
        if (res.status === 401) return router.replace("/login?next=/suscribirse/exito");
        const data = (await res.json()) as { active: boolean };
        if (cancelled) return;
        if (data.active) return router.replace("/panel/primeros-pasos");
      } catch {
        if (tries > 3 && !cancelled) setState("error");
      }
      if (cancelled) return;
      if (tries === 10) setState("slow");
      if (tries < 60) setTimeout(tick, tries < 10 ? 1500 : 5000);
    }
    tick();
    return () => {
      cancelled = true;
    };
  }, [router, sessionId]);

  return (
    <div className="space-y-4 text-center" aria-live="polite">
      <div className="flex items-center justify-center gap-3 text-lg font-medium">
        <Spinner className="h-5 w-5 text-brand-600" /> Activando tu suscripción…
      </div>
      {state === "slow" && (
        <Alert kind="info">
          Está tardando más de lo normal. Tu pago está registrado: en cuanto Stripe lo confirme entrarás automáticamente.
        </Alert>
      )}
      {state === "error" && <Alert kind="warning">Problema de conexión. Seguimos intentándolo…</Alert>}
      <ButtonLink href="/cuenta" variant="ghost">Ver el estado en Mi cuenta</ButtonLink>
    </div>
  );
}
