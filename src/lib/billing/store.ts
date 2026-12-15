import "server-only";
import { authMode, ConfigError } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import type { SubscriptionRecord, SubscriptionStore } from "./types";

const COLUMNS =
  "user_id, stripe_customer_id, stripe_subscription_id, status, current_period_end, cancel_at_period_end, price_id, updated_at";

/** Implementación con Supabase usando la service role (salta el RLS). */
function supabaseStore(): SubscriptionStore {
  const db = createSupabaseAdminClient();
  return {
    async getByUserId(userId) {
      const { data, error } = await db.from("subscriptions").select(COLUMNS).eq("user_id", userId).maybeSingle();
      if (error) throw error;
      return (data as SubscriptionRecord | null) ?? null;
    },
    async findUserIdByCustomerId(customerId) {
      const { data, error } = await db
        .from("subscriptions")
        .select("user_id")
        .eq("stripe_customer_id", customerId)
        .maybeSingle();
      if (error) throw error;
      return (data?.user_id as string | undefined) ?? null;
    },
    async upsert(userId, fields) {
      const { error } = await db
        .from("subscriptions")
        .upsert({ user_id: userId, ...fields, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) throw error;
    },
  };
}

/** Implementación simulada para el modo de prueba. */
function mockStore(): SubscriptionStore {
  const find = (userId: string) =>
    mockCollection("subscriptions").find((r) => r.user_id === userId) as
      | (SubscriptionRecord & { id: string })
      | undefined;
  return {
    async getByUserId(userId) {
      const r = find(userId);
      if (!r) return null;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, ...rest } = r;
      return rest;
    },
    async findUserIdByCustomerId(customerId) {
      const r = mockCollection("subscriptions").find((s) => s.stripe_customer_id === customerId);
      return (r?.user_id as string | undefined) ?? null;
    },
    async upsert(userId, fields) {
      mockWrite((db) => {
        const list = (db.collections.subscriptions ??= []);
        const now = new Date().toISOString();
        const existing = list.find((r) => r.user_id === userId);
        if (existing) Object.assign(existing, fields, { updated_at: now });
        else
          list.push({
            id: userId,
            user_id: userId,
            stripe_customer_id: null,
            stripe_subscription_id: null,
            status: null,
            current_period_end: null,
            cancel_at_period_end: false,
            price_id: null,
            ...fields,
            updated_at: now,
          });
      });
    },
  };
}

export function getSubscriptionStore(): SubscriptionStore {
  const mode = authMode();
  if (mode === "supabase") return supabaseStore();
  if (mode === "mock") return mockStore();
  throw new ConfigError("Supabase");
}
