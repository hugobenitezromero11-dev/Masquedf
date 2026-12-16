import { type NextRequest } from "next/server";
import { emailsSecret, setEmailsOptOut } from "@/lib/emails/service";
import { verifyUnsubscribe } from "@/lib/emails/token";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function page(title: string, body: string, status = 200) {
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Masquedf</title>
<style>body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#f4f4f7;color:#111827;display:grid;place-items:center;min-height:100vh}
main{max-width:440px;margin:24px;background:#fff;border-radius:18px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,.08)}h1{font-size:22px;margin:0 0 12px}p{line-height:1.6;color:#374151}
button,a.b{display:inline-block;margin-top:10px;border:0;border-radius:12px;background:#4f46e5;color:#fff;font-size:16px;font-weight:700;padding:13px 22px;cursor:pointer;text-decoration:none}</style></head>
<body><main><h1>${title}</h1>${body}</main></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function check(request: NextRequest) {
  const u = request.nextUrl.searchParams.get("u") ?? "";
  const t = request.nextUrl.searchParams.get("t") ?? "";
  if (!UUID.test(u) || !emailsSecret() || !(await verifyUnsubscribe(emailsSecret(), u, t))) return null;
  return u;
}

const INVALID = () => page("Enlace no válido", "<p>Este enlace no es válido o está incompleto. Si quieres darte de baja, escríbenos desde masquedf.es/contacto.</p>", 400);

/** Se pide confirmación con un botón: los antivirus del correo abren los enlaces solos. */
export async function GET(request: NextRequest) {
  if (!(await check(request))) return INVALID();
  const action = `${request.nextUrl.pathname}${request.nextUrl.search}`.replace(/&/g, "&amp;");
  return page(
    "¿Darte de baja?",
    `<p>Dejarás de recibir los emails de bienvenida, recordatorios y novedades de Masquedf. Los avisos importantes de tu cuenta y de tus pagos te seguirán llegando.</p>
<form method="post" action="${action}"><button type="submit">Sí, darme de baja</button></form>`,
  );
}

/** También vale para la baja en un clic de Gmail (List-Unsubscribe-Post). */
export async function POST(request: NextRequest) {
  const userId = await check(request);
  if (!userId) return INVALID();
  await setEmailsOptOut(userId, true);
  return page("Listo, te has dado de baja", `<p>No volverás a recibir estos emails. Si cambias de idea, escríbenos.</p><a class="b" href="/">Ir a Masquedf</a>`);
}
