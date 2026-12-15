import "server-only";
import crypto from "node:crypto";
import { secrets } from "@/lib/server/secrets";

export const MOCK_SESSION_COOKIE = "despacho_mock_session";
export const MOCK_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

type Payload = { uid: string; exp: number };

function sign(data: string): string {
  return crypto
    .createHmac("sha256", secrets.mockSessionSecret())
    .update(data)
    .digest("base64url");
}

export function createMockSessionToken(uid: string): string {
  const payload: Payload = { uid, exp: Math.floor(Date.now() / 1000) + MOCK_SESSION_MAX_AGE };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function verifyMockSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = sign(data);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as Payload;
    if (typeof payload.uid !== "string" || payload.exp < Date.now() / 1000) return null;
    return payload.uid;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const ref = Buffer.from(hash, "hex");
  return ref.length === test.length && crypto.timingSafeEqual(ref, test);
}
