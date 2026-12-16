// Configuración del adaptador OpenNext para Cloudflare Workers.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// La app no usa ISR (todo lo privado es dinámico y lo público es estático),
// así que basta con servir las páginas prerenderizadas desde los assets:
// sin R2 ni KV que crear ni pagar aparte.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
