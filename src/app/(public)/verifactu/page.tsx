import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { declaracion, productor, SISTEMA_ID, SISTEMA_NOMBRE, SISTEMA_VERSION } from "@/lib/verifactu/config";
import { formatDate } from "@/lib/time";

export const metadata: Metadata = {
  title: "Verifactu en Masquedf: programa de facturas preparado para VERI*FACTU",
  description: "Cómo cumple Masquedf el Reglamento de sistemas de facturación (VERI*FACTU) y declaración responsable del sistema informático de facturación.",
  alternates: { canonical: "/verifactu" },
};

const pending = <span className="rounded bg-amber-100 px-1.5 text-amber-900">pendiente</span>;

export default function VerifactuPage() {
  const p = productor();
  const d = declaracion();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <h1 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text="VERI*FACTU en Masquedf" /></h1>
      <p className="mt-4 text-lg text-slate-600">
        Masquedf funciona como sistema <strong>VERI*FACTU</strong>: cada factura genera un registro con huella encadenada, lleva el
        código QR tributario y se envía al momento a la Agencia Tributaria, como pide el Reglamento de los sistemas informáticos de
        facturación (Real Decreto 1007/2023) y la Orden HAC/1177/2024.
      </p>

      <h2 className="mt-10 font-display text-2xl font-bold text-slate-900">Qué hace Masquedf por ti</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6 text-slate-700">
        <li>Registro de alta de cada factura, con su <strong>huella SHA-256</strong> encadenada a la anterior.</li>
        <li><strong>QR tributario</strong> y la mención «VERI*FACTU» al principio de cada factura, en la web y en el PDF.</li>
        <li><strong>Envío a la AEAT</strong> en cuanto se emite la factura, con reintentos automáticos si no hay conexión.</li>
        <li>Facturas <strong>inalterables</strong>: una vez emitida no se edita ni se borra; se corrige con una factura rectificativa (serie R) o se anula con su registro de anulación.</li>
        <li>Consulta del estado de cada registro (enviado, con errores o rechazado) y su código seguro de verificación (CSV).</li>
      </ul>
      <p className="mt-4 text-sm text-slate-500">
        Plazos: la obligación de usar sistemas adaptados se ha aplazado varias veces. Según el Real Decreto-ley 43/2026, la fecha para
        empresas y autónomos es el 6 de octubre de 2028 (pendiente de convalidación en el Congreso). Puedes activarlo antes de forma
        voluntaria desde «Mi cuenta».
      </p>
      <p className="mt-4 text-sm">
        <Link href="/guias/verifactu-autonomos" className="font-semibold text-brand-700 underline">
          Guía: Verifactu para autónomos, qué es, cuándo es obligatorio y qué tienes que hacer →
        </Link>
      </p>

      <section id="declaracion" className="mt-12 rounded-2xl border border-slate-300 bg-white p-6 text-sm leading-relaxed text-slate-800 shadow-sm sm:p-8">
        <h2 className="text-center font-bold uppercase tracking-wide">Declaración responsable del sistema informático de facturación</h2>
        <dl className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold">Nombre del sistema informático</dt>
          <dd>{SISTEMA_NOMBRE}</dd>
          <dt className="font-semibold">Código identificador del sistema</dt>
          <dd>{SISTEMA_ID}</dd>
          <dt className="font-semibold">Versión</dt>
          <dd>{SISTEMA_VERSION}</dd>
          <dt className="font-semibold">Componentes y funcionalidades</dt>
          <dd>
            Aplicación web (software como servicio) que se usa desde el navegador. Servidor en Cloudflare Workers y base de datos
            PostgreSQL (Supabase). Permite emitir facturas completas, simplificadas y rectificativas, generar y conservar los registros
            de facturación de alta y de anulación, su encadenamiento y huella, el código QR tributario, y remitir los registros a la
            Agencia Tributaria.
          </dd>
          <dt className="font-semibold">Solo funciona como VERI*FACTU</dt>
          <dd>Sí: cuando se activa, el sistema remite todos los registros de facturación a la AEAT.</dd>
          <dt className="font-semibold">Uso por varios obligados tributarios</dt>
          <dd>Sí: cada usuario es un obligado tributario distinto, con su propia cadena de registros.</dd>
          <dt className="font-semibold">Tipo de firma</dt>
          <dd>No aplica (en la modalidad VERI*FACTU los registros se remiten a la AEAT y no se firman).</dd>
          <dt className="font-semibold">Productor</dt>
          <dd>{p.nombre || pending} · NIF {p.nif || pending}</dd>
          <dt className="font-semibold">Dirección de contacto</dt>
          <dd>{d.direccion || pending} · hola@masquedf.es</dd>
        </dl>
        <p className="mt-6">
          El productor declara que el sistema informático de facturación indicado, en la versión indicada, cumple lo dispuesto en el
          artículo 29.2.j) de la Ley 58/2003, de 17 de diciembre, General Tributaria, en el Reglamento que establece los requisitos
          que deben adoptar los sistemas y programas informáticos o electrónicos que soporten los procesos de facturación de
          empresarios y profesionales, aprobado por el Real Decreto 1007/2023, de 5 de diciembre, en la Orden HAC/1177/2024, de 17 de
          octubre, y en el resto de normas que los desarrollan.
        </p>
        <p className="mt-4">
          En {d.lugar || pending}, a {d.fecha ? formatDate(d.fecha) : pending}.
        </p>
      </section>
    </div>
  );
}
