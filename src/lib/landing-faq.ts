import { LIMITE_DIA } from "@/lib/ia/limits";
import { TRIAL_DAYS } from "@/lib/billing/trial";

/** Preguntas frecuentes de la portada (también van a Google como datos estructurados). */
export const LANDING_FAQ = [
  {
    q: "¿Cuánto cuesta Masquedf?",
    a: `4,99 € al mes, IVA incluido. Es un único plan con todo incluido (facturas VERI*FACTU, gastos con IA, presupuestos, envío a la gestoría, asistente con IA y más de 20 herramientas), sin cuota de alta ni permanencia. No hay planes más caros ni extras de pago. Los primeros ${TRIAL_DAYS} días son gratis.`,
  },
  {
    q: "¿Masquedf cumple con VERI*FACTU?",
    a: "Sí, está preparado: cada factura se registra con una huella encadenada, lleva el código QR tributario en la cabecera y queda listo para enviarse a la Agencia Tributaria (lo activas desde «Mi cuenta»), como pide el Reglamento de sistemas de facturación (RD 1007/2023). Las facturas emitidas no se pueden cambiar: se corrigen con una factura rectificativa en un clic. En la página VERI*FACTU tienes la declaración responsable del sistema.",
  },
  {
    q: "¿Qué puedo hacer con el asistente con IA?",
    a: `Pedirle lo que necesites, escribiendo o dictando: emails, respuestas a clientes y reseñas, correcciones, traducciones, resúmenes, planes paso a paso, ideas para redes o recetas. Con un toque conviertes su respuesta en tareas o la guardas en tus notas. Está incluido en tu suscripción, sin coste extra, con hasta ${LIMITE_DIA} mensajes al día. Revisa siempre lo importante: la IA puede equivocarse.`,
  },
  {
    q: "¿Qué es «Hazle una foto»?",
    a: "Le haces una foto a una factura, un seguro, una multa o un contrato y te decimos qué es, qué te juegas, hasta cuándo y qué hacer, con la respuesta ya escrita. Tienes 3 gratis sin registrarte; con la suscripción entra en tus usos de IA. La foto la lee una IA y Masquedf no la guarda. Puede equivocarse: comprueba el original y, en asuntos serios, consulta con un profesional.",
  },
  {
    q: "¿Hay prueba gratis?",
    a: `Sí: ${TRIAL_DAYS} días gratis la primera vez que te suscribes. Pones tu tarjeta en el pago seguro de Stripe, pero no se cobra nada hasta que termina la prueba. Si cancelas antes desde «Mi cuenta», no pagas nada.`,
  },
  {
    q: "¿Hay algún descuento?",
    a: "Sí: invita a 3 amigos y llévate un 50 % de descuento en tu suscripción, para siempre. En «Mi cuenta» tienes tu enlace personal; cuenta cada amigo que se registre con él y confirme su email. Al llegar a 3, el descuento se aplica solo.",
  },
  {
    q: "¿Puedo cancelar cuando quiera?",
    a: "Sí. Desde «Mi cuenta» abres el portal seguro de Stripe y cancelas en un clic. Sigues teniendo acceso hasta el final del mes que ya has pagado y no se te vuelve a cobrar.",
  },
  {
    q: "¿Qué pasa con mis datos?",
    a: "Son tuyos y solo tú puedes verlos. Puedes descargarlos todos en cualquier momento y, si borras tu cuenta, se eliminan.",
  },
  {
    q: "¿Necesito instalar algo?",
    a: "No. Funciona en el navegador del ordenador, la tablet o el móvil. Solo necesitas tu email y contraseña.",
  },
  {
    q: "¿Cómo se paga y dónde veo mis recibos?",
    a: "Con tarjeta, a través de Stripe: nosotros nunca vemos los datos de tu tarjeta. En el portal de Stripe puedes cambiar la tarjeta y descargar el historial de facturas.",
  },
  {
    q: "¿Las facturas que hago sirven para Hacienda?",
    a: "La herramienta calcula IVA e IRPF y numera tus facturas de forma correlativa. Revisa con tu gestoría los requisitos que te apliquen (por ejemplo, Verifactu).",
  },
];
