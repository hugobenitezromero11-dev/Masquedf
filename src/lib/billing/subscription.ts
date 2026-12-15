import "server-only";
import { cache } from "react";
import { authMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSubscriptionStore } from "./store";
import type { SubscriptionRecord } from "./types";

/**
 * Suscripción del usuario actual. En Supabase se lee con el cliente del
 * usuario, de modo que el RLS garantiza que solo ve la suya.
 */
export const getSubscriptionForUser = cache(
  async (userId: string): Promise<SubscriptionRecord | null> => {
    if (authMode() !== "supabase") return getSubscriptionStore().getByUserId(userId);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("subscriptions")
      .select(
        "user_id, stripe_customer_id, stripe_subscription_id, status, current_period_end, cancel_at_period_end, price_id, updated_at",
      )
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return (data as SubscriptionRecord | null) ?? null;
  },
);
