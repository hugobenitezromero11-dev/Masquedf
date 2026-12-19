/**
 * Punto de entrada del Worker: el de OpenNext (la web) más dos crons (ver
 * "triggers" en wrangler.jsonc): cada hora, las facturas recurrentes, los
 * recordatorios de facturas impagadas y los emails automáticos; cada 5 minutos, el reintento de los registros
 * VERI*FACTU pendientes.
 */
// Lo genera `opennextjs-cloudflare build` (por eso no lo comprueba tsc).
import { default as handler } from "./.open-next/worker.js";

type Env = { EMAILS_SECRET?: string; NEXT_PUBLIC_APP_URL?: string };
type Event = { cron?: string };
type Ctx = { waitUntil(p: Promise<unknown>): void };

export default {
  fetch: handler.fetch,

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
