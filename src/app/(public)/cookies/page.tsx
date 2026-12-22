import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Política de cookies" };

export default function CookiesPage() {
  return (
    <LegalPage title="Política de cookies">
      <p>
        {BRAND.name} solo usa cookies <strong>técnicas</strong>, imprescindibles para que el
        servicio funcione. No usamos cookies de análisis, publicidad ni seguimiento. Por eso no
        mostramos un banner para pedir consentimiento: estas cookies están exentas según el
        artículo 22.2 de la LSSI-CE.
      </p>
      <h2>Cookies que utilizamos</h2>
      <div className="relative overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th scope="col" className="py-2 pr-4">Cookie</th>
              <th scope="col" className="py-2 pr-4">Para qué sirve</th>
              <th scope="col" className="py-2">Duración</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-2 pr-4 font-mono text-xs">sb-*-auth-token</td>
              <td className="py-2 pr-4">Mantener tu sesión iniciada de forma segura (Supabase).</td>
              <td className="py-2">Hasta cerrar sesión o caducar</td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="py-2 pr-4 font-mono text-xs">masquedf_papeles</td>
              <td className="py-2 pr-4">Contar tus 3 usos gratis de «Foto a un papel». Solo guarda ese número.</td>
              <td className="py-2">1 año</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Almacenamiento local</h2>
      <p>
        Guardamos en tu navegador qué recordatorios ya te hemos mostrado, para no repetirlos. No
        sale de tu dispositivo.
      </p>
      <h2>Pagos</h2>
      <p>
        Cuando pagas, se te redirige a la página segura de Stripe (checkout.stripe.com), que puede
        usar sus propias cookies para procesar el pago y prevenir el fraude. Consulta la política
        de cookies de Stripe.
      </p>
      <h2>Cómo gestionarlas</h2>
      <p>
        Puedes borrar o bloquear las cookies desde la configuración de tu navegador. Si bloqueas
        las técnicas, no podrás iniciar sesión.
      </p>
    </LegalPage>
  );
}
