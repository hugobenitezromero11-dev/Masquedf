import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, TextField } from "@/components/forms";
import { SubmitButton } from "@/components/submit-button";
import { Alert, ButtonLink, Card, cx, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";
import { describeSubscription, hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { paymentsMode } from "@/lib/env";
import { isAdminEmail } from "@/lib/analytics/store";
import { openPortal } from "../suscribirse/actions";
import { deleteAccount } from "./actions";
import { InviteCard } from "@/components/referrals/invite-card";
import { REFERRAL_PERCENT_OFF, shareText } from "@/lib/referrals/rules";
import { getReferralPanel } from "@/lib/referrals/service";
import { VerifactuActivationForm } from "@/components/verifactu/activation-form";
import { entorno, productor } from "@/lib/verifactu/config";
import { envioDisponible } from "@/lib/verifactu/sender";
import { verifactuDesde } from "@/lib/verifactu/store";
import { formatDateTime } from "@/lib/time";

export const metadata: Metadata = { title: "Mi cuenta" };

const TONE = {
  good: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warning: "bg-amber-50 text-amber-900 ring-amber-200",
  critical: "bg-red-50 text-red-800 ring-red-200",
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
};
const ICON = { good: "✓", warning: "!", critical: "✕", neutral: "–" };

export default async function AccountPage({ searchParams }: PageProps<"/cuenta">) {
  const user = await requireUser("/cuenta");
  const sp = await searchParams;
  const sub = await getSubscriptionForUser(user.id);
  const view = describeSubscription(sub);
  const active = hasActiveAccess(sub);
  const isCustomer = Boolean(sub?.stripe_customer_id);
  const simulated = paymentsMode() === "mock";
  const vfDesde = active ? await verifactuDesde(user.id).catch(() => null) : null;
  const vfProd = productor();
  const invite = await getReferralPanel(user.id).catch((err) => {
    console.error("[invitaciones] panel", err);
    return null;
  });

  return (
    <main id="contenido" className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <PageHeader title="Mi cuenta" actions={
          <>
            {isAdminEmail(user.email) && <ButtonLink href="/estadisticas" variant="secondary">📊 Estadísticas</ButtonLink>}
            {active && <ButtonLink href="/panel">Ir al panel</ButtonLink>}
          </>
        }
      />
      {sp.aviso === "contrasena" && <Alert kind="success">Contraseña actualizada.</Alert>}

      <Card>
        <h2 className="font-semibold">Suscripción</h2>
        <p className="mt-3 flex items-center gap-2">
          <span className={cx("inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ring-1", TONE[view.tone])}>
            <span aria-hidden="true">{ICON[view.tone]}</span>
            {view.label}
          </span>
        </p>
        {view.detail && <p className="mt-2 text-sm text-slate-600">{view.detail}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {!active && !["past_due", "unpaid"].includes(sub?.status ?? "") && (
            <ButtonLink href="/suscribirse">Suscribirme</ButtonLink>
          )}
          {isCustomer && (
            <ActionForm action={openPortal} showSuccess={false}>
              <SubmitButton variant={active ? "secondary" : "primary"} pendingText="Abriendo…">
                {["past_due", "unpaid"].includes(sub?.status ?? "") ? "Actualizar tarjeta" : "Gestionar suscripción y facturas"}
              </SubmitButton>
            </ActionForm>
          )}
        </div>
        {isCustomer && (
          <p className="mt-3 text-xs text-slate-500">
            {simulated ? "Modo de prueba: se abre un portal simulado." : "Se abre el portal seguro de Stripe: cancelar, cambiar de tarjeta y descargar tus facturas."}
          </p>
        )}
      </Card>

      {invite && (
        <section id="invita">
          <InviteCard
            url={invite.url}
            text={shareText(invite.url)}
            confirmed={invite.confirmed}
            needed={invite.needed}
            status={invite.status}
            percent={REFERRAL_PERCENT_OFF}
          />
        </section>
      )}

      <Card>
        <h2 className="font-semibold">Datos de acceso</h2>
        <dl className="mt-3 text-sm">
          <dt className="text-slate-500">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </dl>
        <Link href="/nueva-contrasena" className="mt-4 inline-block text-sm text-brand-700 underline">
          Cambiar contraseña
        </Link>
      </Card>

      {active && (
        <Card id="verifactu">
          <h2 className="font-semibold">🛡️ VERI*FACTU</h2>
          <p className="mt-2 text-sm text-slate-600">
            Con VERI*FACTU cada factura se registra con una huella encadenada, lleva el QR tributario y se envía al momento a la
            Agencia Tributaria. Es la modalidad que exige el Reglamento de sistemas de facturación (RD 1007/2023).{" "}
            <Link href="/verifactu" className="text-brand-700 underline">Más información y declaración responsable</Link>.
          </p>
          {vfDesde ? (
            <div className="mt-3">
              <Alert kind="success" title="VERI*FACTU activado">
                Desde el {formatDateTime(vfDesde)}. Tus facturas se registran y se envían a la AEAT
                {entorno() === "pruebas" ? " (entorno de pruebas)" : ""}.
              </Alert>
            </div>
          ) : envioDisponible() ? (
            <VerifactuActivationForm productor={vfProd.nombre ? `${vfProd.nombre} (NIF ${vfProd.nif})` : "Masquedf"} />
          ) : (
            <div className="mt-3">
              <Alert kind="info" title="Muy pronto">Estamos terminando la conexión con la AEAT. Te avisaremos para activarlo con un clic.</Alert>
            </div>
          )}
        </Card>
      )}

      <Card>
        <h2 className="font-semibold">Tus datos</h2>
        <p className="mt-2 text-sm text-slate-600">
          Descarga una copia de todo lo que has guardado en Masquedf (tareas, facturas, movimientos, notas…) en formato JSON.
        </p>
        <a href="/api/cuenta/exportar" className="mt-3 inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100">
          Descargar mis datos
        </a>
      </Card>

      <Card className="border-red-200">
        <h2 className="font-semibold text-red-800">Borrar mi cuenta</h2>
        <p className="mt-2 text-sm text-slate-600">
          Se cancela tu suscripción en el acto y se borran tu cuenta y todos tus datos. <strong>No se puede deshacer.</strong>{" "}
          Las facturas de tu suscripción las conserva Stripe el tiempo que exige la ley. Te recomendamos descargar tus datos antes.
        </p>
        <ActionForm action={deleteAccount} className="mt-4 flex flex-wrap items-end gap-3" showSuccess={false}>
          <TextField name="confirm" label="Escribe BORRAR para confirmar" autoComplete="off" className="w-56" />
          <SubmitButton variant="danger" pendingText="Borrando…">Borrar mi cuenta</SubmitButton>
        </ActionForm>
      </Card>
    </main>
  );
}
