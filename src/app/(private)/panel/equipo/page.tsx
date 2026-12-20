import type { Metadata } from "next";
import { ActionForm, SelectField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { Rise3D, Tilt3D } from "@/components/motion/three-d";
import { CopyButton } from "@/components/quotes/copy-button";
import { SubmitButton } from "@/components/submit-button";
import { Card, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { appUrl } from "@/lib/env";
import { ROLES, teamUrl, type TeamAccess } from "@/lib/team/core";
import { formatDateTime } from "@/lib/time";
import { createAccess, revokeAccess, rotateAccess } from "./actions";

export const metadata: Metadata = { title: "Equipo y permisos" };

export default async function EquipoPage() {
  const user = await requireSubscriber("/panel/equipo");
  const repo = await getRepo(user.id);
  const accesses = await repo.list<TeamAccess>("team_access", { orderBy: "created_at", ascending: false });
  const base = appUrl();

  return (
    <>
      <PageHeader
        title="Equipo y permisos"
        description="Da acceso a tu gestoría o a tus empleados con un enlace privado. Tú decides qué pueden hacer, y lo quitas cuando quieras."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {(Object.keys(ROLES) as (keyof typeof ROLES)[]).map((r, i) => (
          <Tilt3D key={r} delay={i * 0.08} className="h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-semibold text-slate-900">
              <span aria-hidden="true">{r === "gestoria" ? "🧾 " : "🧑‍💼 "}</span>
              {ROLES[r].label}
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {ROLES[r].can.map((c) => (
                <li key={c} className="flex gap-2 text-slate-700"><span aria-hidden="true" className="text-emerald-600">✓</span>{c}</li>
              ))}
              {ROLES[r].cannot.map((c) => (
                <li key={c} className="flex gap-2 text-slate-500"><span aria-hidden="true" className="text-rose-500">✕</span>{c}</li>
              ))}
            </ul>
          </Tilt3D>
        ))}
      </div>

      <Card className="mb-6">
        <h2 className="font-semibold">Dar acceso</h2>
        <ActionForm action={createAccess} className="mt-3 grid gap-3 sm:grid-cols-6">
          <TextField name="name" label="¿A quién?" placeholder="Gestoría López" className="sm:col-span-3" maxLength={80} required />
          <SelectField
            name="role"
            label="Qué puede hacer"
            className="sm:col-span-3"
            options={[
              { value: "gestoria", label: ROLES.gestoria.label },
              { value: "empleado", label: ROLES.empleado.label },
            ]}
          />
          <div className="sm:col-span-6">
            <SubmitButton pendingText="Creando…">Crear enlace de acceso</SubmitButton>
          </div>
        </ActionForm>
        <p className="mt-3 text-xs text-slate-500">
          No necesitan crear cuenta ni pagar nada. El enlace es secreto: quien lo tenga entra con esos permisos, así que envíaselo solo a esa persona.
        </p>
      </Card>

      <h2 className="mb-3 font-display text-lg font-semibold text-slate-900">Accesos ({accesses.length})</h2>
      {accesses.length === 0 ? (
        <p className="rounded-2xl bg-white p-5 text-sm text-slate-500 ring-1 ring-slate-200">Todavía no has dado acceso a nadie.</p>
      ) : (
        <ul className="space-y-3">
          {accesses.map((a, i) => {
            const url = teamUrl(base, a.token);
            const msg = `Hola, te doy acceso a mi Masquedf (${ROLES[a.role].short.toLowerCase()}): ${url}`;
            return (
              <Rise3D as="li" key={a.id} delay={i * 0.05} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{a.name}</p>
                    <p className="text-xs text-slate-500">
                      <span className={a.role === "gestoria" ? "rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800" : "rounded-full bg-violet-100 px-2 py-0.5 font-semibold text-violet-800"}>
                        {ROLES[a.role].short}
                      </span>{" "}
                      · {a.last_used_at ? `Último uso: ${formatDateTime(a.last_used_at)}` : "Aún no lo ha usado"}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <InlineAction action={rotateAccess} fields={{ id: a.id }} label={`Cambiar el enlace de ${a.name}`} confirm="El enlace actual dejará de funcionar. ¿Crear uno nuevo?" variant="ghost" className="px-2 py-1 text-xs">
                      Cambiar enlace
                    </InlineAction>
                    <InlineAction action={revokeAccess} fields={{ id: a.id }} label={`Quitar el acceso de ${a.name}`} confirm={`¿Quitar el acceso de ${a.name}? El enlace dejará de funcionar.`} variant="ghost" className="px-2 py-1 text-xs text-red-700">
                      Quitar acceso
                    </InlineAction>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 p-2 ring-1 ring-slate-200">
                  <code className="min-w-0 flex-1 truncate text-xs text-slate-700">{url}</code>
                  <CopyButton value={url} label={`enlace de ${a.name}`} />
                </div>
                <p className="mt-2 flex flex-wrap gap-3 text-xs">
                  <a className="font-semibold text-emerald-700 hover:underline" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>
                  <a className="font-semibold text-brand-700 hover:underline" href={`mailto:?subject=${encodeURIComponent("Acceso a mi Masquedf")}&body=${encodeURIComponent(msg)}`}>Enviar por email</a>
                  <a className="font-semibold text-slate-600 hover:underline" href={url} target="_blank" rel="noopener noreferrer">Ver lo que ve →</a>
                </p>
              </Rise3D>
            );
          })}
        </ul>
      )}
    </>
  );
}
