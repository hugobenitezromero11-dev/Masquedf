import "server-only";
import { appUrl } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { EMAIL_KINDS, renderEmail, taxCampaign, type EmailExtra, type EmailKind } from "./templates";
import { unsubscribeToken } from "./token";

export const emailsSecret = () => process.env.EMAILS_SECRET?.trim() || "";
const FROM = "Masquedf <hola@masquedf.es>";
const REPLY_TO = "hola@masquedf.es";

export function emailsConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && emailsSecret());
}

async function unsubscribeUrl(userId: string) {
  const t = await unsubscribeToken(emailsSecret(), userId);
  return `${appUrl()}/api/emails/baja?u=${userId}&t=${t}`;
}

async function send(to: string, kind: EmailKind, userId: string, extra?: EmailExtra) {
  const unsubscribe = await unsubscribeUrl(userId);
  const { subject, html, text } = renderEmail(kind, { base: appUrl(), unsubscribe, extra });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `${kind}-${userId}`,
    },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: REPLY_TO,
      subject,
      html,
      text,
      headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      tags: [{ name: "tipo", value: kind }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/**
 * Envía los emails automáticos que tocan (lo llama el cron cada hora).
 * Cada usuario recibe como mucho uno de cada tipo y nunca dos en la misma pasada.
 */
export async function runAutomaticEmails(limit = 50) {
  const db = createSupabaseAdminClient();
  const summary: Record<string, number> = {};
  const touched = new Set<string>();
  const campaign = taxCampaign(new Date());
  const kinds: EmailKind[] = campaign ? [...EMAIL_KINDS, campaign.kind] : EMAIL_KINDS;
  for (const kind of kinds) {
    const { data, error } = await db.rpc("emails_pendientes", { p_kind: kind, p_limit: limit });
    if (error) throw error;
    let sent = 0;
    for (const row of (data ?? []) as { user_id: string; email: string; extra: EmailExtra }[]) {
      if (touched.has(row.user_id)) continue;
      try {
        const { error: logErr } = await db.from("email_log").insert({ user_id: row.user_id, kind });
        if (logErr) continue; // ya enviado por otra pasada
        await send(row.email, kind, row.user_id, row.extra);
        touched.add(row.user_id);
        sent++;
      } catch (err) {
        console.error("[emails]", kind, err);
        await db.from("email_log").delete().eq("user_id", row.user_id).eq("kind", kind);
      }
    }
    summary[kind] = sent;
  }
  return summary;
}

export async function setEmailsOptOut(userId: string, optOut: boolean) {
  const { error } = await createSupabaseAdminClient().from("profiles").update({ emails_opt_out: optOut }).eq("id", userId);
  if (error) throw error;
}
