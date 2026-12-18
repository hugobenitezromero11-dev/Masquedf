/** Enlace público de un presupuesto o una factura: 24 bytes aleatorios en base64url (32 caracteres). */
export const PUBLIC_TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

export function newPublicToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_");
}

export const quoteUrl = (base: string, token: string) => `${base}/presupuesto/${token}`;

export const invoiceUrl = (base: string, token: string) => `${base}/factura/${token}`;
