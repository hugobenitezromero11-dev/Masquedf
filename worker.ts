/**
 * Punto de entrada del Worker: el de OpenNext (la web) más dos crons (ver
 * "triggers" en wrangler.jsonc): cada hora, las facturas recurrentes, los
 * recordatorios de facturas impagadas y los emails automáticos; cada 5 minutos, el reintento de los registros
 * VERI*FACTU pendientes.
 */
// Lo genera `opennextjs-cloudflare build` (por eso no lo comprueba tsc).
import { default as handler } from "./.open-next/worker.js";

type Env = { EMAILS_SECRET?: string; NEXT_PUBLIC_APP_URL?: string; PROXY_SECRET?: string };
type Event = { cron?: string };
type Ctx = { waitUntil(p: Promise<unknown>): void };

/**
 * En España algunos operadores bloquean IPs de Cloudflare (bloqueos de LaLiga),
 * así que masquedf.es llega a través de un proxy en Netlify que reenvía a
 * ORIGIN_HOST con la cabecera secreta x-masquedf-proxy. Aquí se deshace el
 * cambio de host para que la app vea siempre masquedf.es y la IP real del
 * visitante. Quien entre a ORIGIN_HOST directamente va a masquedf.es.
 */
const ORIGIN_HOST = "origin.masquedf.es";

function fromProxy(request: Request, env: Env): Request | Response | null {
  const url = new URL(request.url);
  if (url.hostname !== ORIGIN_HOST) return null;
  const app = new URL(env.NEXT_PUBLIC_APP_URL ?? "https://masquedf.es");
  url.protocol = app.protocol;
  url.host = app.host;
  const secret = request.headers.get("x-masquedf-proxy");
  if (!env.PROXY_SECRET || secret !== env.PROXY_SECRET) {
    return Response.redirect(url.toString(), 301);
  }
  const headers = new Headers(request.headers);
  headers.delete("x-masquedf-proxy");
  headers.set("host", app.host);
  headers.set("x-forwarded-host", app.host);
  headers.set("x-forwarded-proto", app.protocol.replace(":", ""));
  const ip =
    headers.get("x-nf-client-connection-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) headers.set("cf-connecting-ip", ip);
  return new Request(url.toString(), new Request(request, { headers }));
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx) {
    const routed = fromProxy(request, env);
    if (routed instanceof Response) return routed;
    return handler.fetch(routed ?? request, env, ctx);
  },

  async scheduled(event: Event, env: Env, ctx: Ctx) {
    if (!env.EMAILS_SECRET) return;
    const base = env.NEXT_PUBLIC_APP_URL ?? "https://masquedf.es";
    const call = async (path: string) => {
      const req = new Request(`${base}${path}`, { method: "POST", headers: { authorization: `Bearer ${env.EMAILS_SECRET}` } });
      const res: Response = await handler.fetch(req, env, ctx);
      console.info("[cron]", path, res.status, await res.text());
    };
    await call("/api/cron/verifactu");
    if (event.cron === "17 * * * *") {
      await call("/api/cron/recurrentes");
      await call("/api/cron/impagos");
      await call("/api/cron/emails");
    }
  },
};

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
