import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function PrivacyPage() {
  const mail = <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>;
  return (
    <LegalPage title="Política de privacidad">
      <p>
        Esta política explica cómo se tratan tus datos personales cuando usas {BRAND.name}, de
        acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Titular: {BRAND.owner}{BRAND.taxId ? ` (NIF ${BRAND.taxId})` : ""}</li>
        <li>Domicilio: {BRAND.city}, {BRAND.country}</li>
        <li>Contacto: {mail}</li>
      </ul>

      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li><strong>Datos de cuenta:</strong> email y contraseña (guardada cifrada, nunca en claro).</li>
        <li><strong>Datos que introduces en las herramientas:</strong> tareas, hábitos, facturas y presupuestos (incluidos los datos de tus clientes que añadas), movimientos e inversiones, notas y citas.</li>
        <li><strong>Datos de suscripción y pago:</strong> estado de la suscripción e identificadores de cliente de Stripe. Los datos de la tarjeta los trata directamente Stripe: nunca llegan a nuestros servidores.</li>
        <li><strong>Asistente de IA:</strong> los mensajes que escribes al asistente se envían a Anthropic para generar la respuesta. No guardamos el contenido de tus conversaciones (se quedan solo en tu dispositivo); solo contamos cuántos mensajes usas para aplicar los límites. No escribas datos especialmente sensibles (salud, contraseñas, datos bancarios).</li>
        <li><strong>Datos técnicos:</strong> dirección IP y registros técnicos necesarios para la seguridad del servicio.</li>
        <li><strong>Foto a un papel:</strong> la foto o el PDF que subes se envía a Anthropic para leerlo y explicártelo. No guardamos el archivo ni la respuesta. Para limitar los usos gratis usamos una cookie técnica y un contador anónimo diario. Tapa antes los datos que no hagan falta (DNI, cuenta bancaria, datos de salud).</li>
        <li><strong>Estadísticas de visitas:</strong> contamos de forma anónima las páginas vistas, la web de procedencia, el tipo de dispositivo y los clics en los botones principales. No usamos cookies para ello ni guardamos tu IP: solo un código aleatorio que cambia cada día y no permite identificarte.</li>
      </ul>
      <p>
        Los ficheros que subes al limpiador de datos se procesan en el momento y no se guardan.
      </p>

      <h2>3. Para qué y con qué base legal</h2>
      <ul>
        <li>Prestarte el servicio, gestionar tu cuenta y tu suscripción: ejecución del contrato (art. 6.1.b RGPD).</li>
        <li>Cumplir obligaciones fiscales y contables sobre los pagos: obligación legal (art. 6.1.c RGPD).</li>
        <li>Garantizar la seguridad y prevenir el fraude o el abuso: interés legítimo (art. 6.1.f RGPD).</li>
        <li>Responder a tus consultas: tu consentimiento y nuestro interés legítimo en atenderte.</li>
        <li>
          Enviarte unos pocos emails sobre el propio servicio (bienvenida, recordatorio para empezar la prueba, aviso antes de
          que termine y, si cancelas, uno al mes para contarte las novedades): interés legítimo y art. 21.2 de la LSSI, al
          ser clientes o usuarios registrados. Cada email incluye un enlace para darte de baja en un clic.
        </li>
      </ul>
      <p>No usamos tus datos para publicidad ni elaboramos perfiles comerciales.</p>

      <h2>4. Cuánto tiempo los conservamos</h2>
      <p>
        Mientras tengas cuenta. Si la eliminas, borramos tus datos, salvo los que debamos conservar
        por obligación legal (por ejemplo, los datos de facturación de tu suscripción, durante los
        plazos que marca la normativa fiscal).
      </p>

      <h2>5. Quién trata datos por nuestra cuenta</h2>
      <p>Usamos proveedores que actúan como encargados del tratamiento con contrato conforme al RGPD:</p>
      <ul>
        <li><strong>Supabase</strong>: base de datos y autenticación.</li>
        <li><strong>Stripe</strong>: cobro de la suscripción y gestión de pagos.</li>
        <li><strong>Netlify</strong>: alojamiento del sitio web.</li>
        <li><strong>Anthropic</strong>: genera las respuestas del asistente de IA y lee las fotos y documentos que subes para que te los expliquemos. Según sus condiciones comerciales, no usa estos datos para entrenar sus modelos.</li>
      </ul>
      <p>
        Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo. En
        ese caso, la transferencia se ampara en el Marco de Privacidad de Datos UE-EE. UU. o en
        las cláusulas contractuales tipo de la Comisión Europea.
      </p>

      <h2>6. Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del
        tratamiento y portabilidad escribiendo a {mail}. Si consideras que no hemos atendido
        correctamente tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos
        (<a href="https://www.aepd.es" rel="noopener noreferrer" target="_blank">www.aepd.es</a>).
      </p>

      <h2>7. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas adecuadas: conexiones cifradas (HTTPS),
        contraseñas cifradas, control de acceso por usuario en la base de datos y claves secretas
        guardadas solo en el servidor.
      </p>

      <h2>8. Edad mínima</h2>
      <p>El servicio está dirigido a mayores de 18 años.</p>
    </LegalPage>
  );
}
