import { NextResponse } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { collectReminders } from "@/lib/tools/reminders";

/** Recordatorios de la próxima 24 h (y de la última hora) del usuario. */
export async function GET() {
  const access = await getSubscriberOrNull();
  if (access.status !== "ok") {
    return NextResponse.json({ error: access.status }, { status: access.status === "unauthenticated" ? 401 : 403 });
  }
  const repo = await getRepo(access.user.id);
  const now = Date.now();
  const from = new Date(now - 60 * 60 * 1000);
  const to = new Date(now + 24 * 60 * 60 * 1000);
  const [tasks, appts] = await Promise.all([
    repo.list<{ id: string; title: string; remind_at: string | null; done: boolean }>("tasks", {
      filters: [{ column: "done", op: "eq", value: false }],
    }),
    repo.list<{ id: string; title: string; starts_at: string; remind_minutes: number | null }>("appointments", {
      filters: [{ column: "starts_at", op: "gte", value: from.toISOString() }],
    }),
  ]);
  return NextResponse.json(
    { reminders: collectReminders(tasks, appts, from, to) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
