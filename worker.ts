/**
 * Punto de entrada del Worker: el de OpenNext (la web) más un cron que envía
 * los emails automáticos cada hora (ver "triggers" en wrangler.jsonc).
 */
// Lo genera `opennextjs-cloudflare build` (por eso no lo comprueba tsc).
import { default as handler } from "./.open-next/worker.js";

type Env = { EMAILS_SECRET?: string; NEXT_PUBLIC_APP_URL?: string };
type Ctx = { waitUntil(p: Promise<unknown>): void };

export default {
  fetch: handler.fetch,

  async scheduled(_event: unknown, env: Env, ctx: Ctx) {
    if (!env.EMAILS_SECRET) return;
    const url = `${env.NEXT_PUBLIC_APP_URL ?? "https://masquedf.es"}/api/cron/emails`;
    const req = new Request(url, { method: "POST", headers: { authorization: `Bearer ${env.EMAILS_SECRET}` } });
    const res: Response = await handler.fetch(req, env, ctx);
    console.info("[cron] emails", res.status, await res.text());
  },
};

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
