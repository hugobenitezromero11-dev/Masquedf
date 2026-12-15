import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Aviso legal" };

export default function AvisoLegalPage() {
  return (
    <LegalPage title="Aviso legal">
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de la
        Información y de Comercio Electrónico (LSSI-CE), se informa de los datos del titular de
        este sitio web:
      </p>
      <ul>
        <li><strong>Titular:</strong> {BRAND.owner}</li>
        <li><strong>NIF:</strong> {BRAND.taxId || "[pendiente de completar]"}</li>
        <li><strong>Domicilio:</strong> {BRAND.city}, {BRAND.country}</li>
        <li><strong>Email:</strong> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
        <li><strong>Nombre comercial:</strong> {BRAND.name}</li>
        <li><strong>Actividad:</strong> prestación de un servicio en línea por suscripción con herramientas de productividad y gestión para autónomos y pequeños negocios.</li>
      </ul>
      <h2>Condiciones de uso del sitio</h2>
      <p>
        El acceso a este sitio web es gratuito y atribuye la condición de usuario. El uso del
        servicio de pago se rige además por los <a href="/terminos">términos de uso</a>.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        Los contenidos, el diseño y el código de este sitio son titularidad de {BRAND.owner} o se
        usan con licencia. No se permite su reproducción sin autorización, salvo para uso personal.
      </p>
      <h2>Protección de datos</h2>
      <p>
        El tratamiento de datos personales se explica en la <a href="/privacidad">política de privacidad</a>,
        y el uso de cookies en la <a href="/cookies">política de cookies</a>.
      </p>
      <h2>Legislación aplicable</h2>
      <p>Este aviso legal se rige por la legislación española.</p>
    </LegalPage>
  );
}
