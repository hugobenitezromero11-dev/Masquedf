import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Términos de uso" };

export default async function TermsPage() {
  const price = await getPlanPrice();
  const mail = <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>;
  return (
    <LegalPage title="Términos de uso y condiciones de contratación">
      <h2>1. Quiénes somos</h2>
      <p>
        {BRAND.name} es un servicio en línea prestado por {BRAND.owner}, con domicilio en{" "}
        {BRAND.city} ({BRAND.country}). Contacto: {mail}. Más datos en el <a href="/aviso-legal">aviso legal</a>.
      </p>

      <h2>2. El servicio</h2>
      <p>
        {BRAND.name} ofrece, mediante suscripción, un conjunto de herramientas: asistente de
        inteligencia artificial (con un límite de uso diario y mensual), tareas y hábitos con
        recordatorios, facturas y presupuestos, limpieza de datos (CSV, PDF y contactos), control de
        gastos, ingresos e inversiones, notas y citas, conversor de archivos, voz a texto,
        calculadoras y utilidades (códigos QR, optimización de imágenes, audio a MP3, generador de
        contraseñas y reparto de gastos). Las funciones pueden mejorar o ampliarse con el tiempo.
      </p>
      <p>
        Las herramientas son de ayuda a la gestión y no sustituyen el asesoramiento fiscal,
        contable ni legal. Las respuestas del asistente de IA se generan automáticamente y pueden
        contener errores: revísalas antes de usarlas. Eres responsable de revisar los documentos que generes (por ejemplo,
        facturas) y de que cumplan la normativa que te aplique.
      </p>

      <h2>3. Cuenta</h2>
      <p>
        Para usar el servicio necesitas una cuenta con un email válido y una contraseña. Debes
        mantenerla en secreto y avisarnos si sospechas de un uso no autorizado.
      </p>

      <h2>4. Precio y pago</h2>
      <p>
        La suscripción cuesta {price ? formatPlanPrice(price) : "el precio indicado en la web"} (IVA
        incluido) y se renueva automáticamente cada mes hasta que la canceles. El cobro se realiza
        por adelantado al inicio de cada periodo mediante Stripe. Si cambiamos el precio, te
        avisaremos con al menos 30 días de antelación y podrás cancelar antes de que se aplique.
      </p>
      <p>
        Si un cobro falla, el acceso a las herramientas puede suspenderse hasta que actualices tu
        método de pago.
      </p>
      <p id="invitaciones">
        <strong>Invita a 3 amigos.</strong> Desde «Mi cuenta» tienes un enlace personal de invitación. Cuando 3
        personas distintas se registran con tu enlace y confirman su email, se aplica un 50 % de descuento a tu
        suscripción mientras siga activa. Invitarte a ti mismo con otros emails o alias, o crear cuentas falsas, no
        cuenta y podemos retirar el descuento. El descuento no se canjea por dinero ni se acumula con otros
        descuentos. Podemos cambiar o terminar el programa avisando con antelación; los descuentos ya conseguidos
        se mantienen.
      </p>

      <h2 id="cancelacion">5. Cancelación y reembolsos</h2>
      <ul>
        <li>
          La primera vez que te suscribes tienes {TRIAL_DAYS} días de prueba gratis. El primer cobro se hace al terminar la
          prueba; si cancelas antes, no se te cobra nada. La prueba se ofrece una sola vez por persona.
        </li>
        <li>Puedes cancelar la suscripción en cualquier momento desde tu cuenta, sin permanencia ni penalización.</li>
        <li>Al cancelar, mantienes el acceso hasta el final del periodo ya pagado y no se te volverá a cobrar.</li>
        <li>No se reembolsan los periodos ya iniciados, salvo en los casos previstos por la ley o en el derecho de desistimiento descrito a continuación.</li>
        <li>Si crees que se te ha cobrado por error, escríbenos a {mail} y lo revisaremos.</li>
      </ul>

      <h2>6. Derecho de desistimiento</h2>
      <p>
        Si contratas como consumidor, dispones de 14 días naturales desde la contratación para
        desistir sin necesidad de justificación, escribiendo a {mail}. Al suscribirte solicitas
        expresamente que el servicio empiece de inmediato: si desistes dentro de ese plazo, te
        reembolsaremos el importe pagado descontando la parte proporcional al tiempo ya disfrutado,
        en un máximo de 14 días y por el mismo medio de pago.
      </p>

      <h2>7. Uso aceptable</h2>
      <p>
        No puedes usar el servicio para fines ilícitos, para tratar datos de terceros sin base
        legal, ni para intentar acceder a cuentas ajenas o dañar el sistema. Podemos suspender las
        cuentas que incumplan estas condiciones.
      </p>

      <h2>8. Tus datos</h2>
      <p>
        Los datos que introduces son tuyos. Los tratamos según la{" "}
        <a href="/privacidad">política de privacidad</a>. Cuando incluyas datos de tus clientes, tú
        eres el responsable de ese tratamiento y {BRAND.name} actúa como encargado.
      </p>

      <h2>9. Disponibilidad y responsabilidad</h2>
      <p>
        Trabajamos para que el servicio esté disponible y sea fiable, pero puede haber
        interrupciones por mantenimiento o causas ajenas. En la medida en que lo permita la ley,
        nuestra responsabilidad se limita al importe pagado en los últimos 12 meses. Nada de lo
        anterior limita tus derechos como consumidor.
      </p>

      <h2>10. Cambios en estos términos</h2>
      <p>
        Si modificamos estos términos te avisaremos por email con antelación razonable. Si no
        estás de acuerdo, podrás cancelar la suscripción.
      </p>

      <h2>11. Ley aplicable</h2>
      <p>
        Estos términos se rigen por la legislación española. Si eres consumidor, podrás acudir a
        los tribunales de tu domicilio.
      </p>
    </LegalPage>
  );
}
