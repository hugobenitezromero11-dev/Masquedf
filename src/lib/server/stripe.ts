import "server-only";
import Stripe from "stripe";
import { secrets } from "./secrets";

let client: Stripe | null = null;

/** Cliente de Stripe (solo servidor). Usa la versión de API fijada por el SDK. */
export function getStripe(): Stripe {
  if (!client) {
    client = new Stripe(secrets.stripeSecretKey(), {
      appInfo: { name: "Masquedf" },
      maxNetworkRetries: 2,
      // fetch funciona igual en Netlify Functions y detrás de proxies.
      httpClient: Stripe.createFetchHttpClient(),
    });
  }
  return client;
}
