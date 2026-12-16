import "server-only";
import { authMode, ConfigError } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { mockCollection, mockWrite } from "@/lib/mock/db";

export type ReferralCode = { user_id: string; code: string; reward_applied_at: string | null };

/** Acceso a datos de las invitaciones (Supabase con service role, o simulado). */
export interface ReferralStore {
  getCode(userId: string): Promise<ReferralCode | null>;
  /** Inserta el código; false si ya existía ese código (colisión). */
  insertCode(userId: string, code: string): Promise<boolean>;
  findOwner(code: string): Promise<string | null>;
  /** Registra que `referredId` llegó invitado por `referrerId` (una sola vez). */
  addReferral(referredId: string, referrerId: string): Promise<void>;
  referrerOf(referredId: string): Promise<string | null>;
  /** Invitados con el email confirmado. */
  confirmedCount(userId: string): Promise<number>;
  markApplied(userId: string): Promise<void>;
  emailOf(userId: string): Promise<string | null>;
}

function supabaseStore(): ReferralStore {
  const db = createSupabaseAdminClient();
  return {
    async getCode(userId) {
      const { data, error } = await db
        .from("referral_codes")
        .select("user_id, code, reward_applied_at")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return (data as ReferralCode | null) ?? null;
    },
    async insertCode(userId, code) {
      const { error } = await db.from("referral_codes").insert({ user_id: userId, code });
      if (!error) return true;
      if (error.code === "23505") return false; // único: el código o el usuario ya existen
      throw error;
    },
    async findOwner(code) {
      const { data, error } = await db.from("referral_codes").select("user_id").eq("code", code).maybeSingle();
      if (error) throw error;
      return (data?.user_id as string | undefined) ?? null;
    },
    async addReferral(referredId, referrerId) {
      const { error } = await db
        .from("referrals")
        .upsert({ referred_id: referredId, referrer_id: referrerId }, { onConflict: "referred_id", ignoreDuplicates: true });
      if (error) throw error;
    },
    async referrerOf(referredId) {
      const { data, error } = await db.from("referrals").select("referrer_id").eq("referred_id", referredId).maybeSingle();
      if (error) throw error;
      return (data?.referrer_id as string | undefined) ?? null;
    },
    async confirmedCount(userId) {
      const { data, error } = await db.rpc("invitaciones_confirmadas", { p_user: userId });
      if (error) throw error;
      return Number(data ?? 0);
    },
    async markApplied(userId) {
      const { error } = await db
        .from("referral_codes")
        .update({ reward_applied_at: new Date().toISOString() })
        .eq("user_id", userId)
        .is("reward_applied_at", null);
      if (error) throw error;
    },
    async emailOf(userId) {
      const { data, error } = await db.auth.admin.getUserById(userId);
      if (error) return null;
      return data.user?.email ?? null;
    },
  };
}

function mockStore(): ReferralStore {
  return {
    async getCode(userId) {
      const r = mockCollection("referral_codes").find((x) => x.user_id === userId);
      return r ? { user_id: userId, code: String(r.code), reward_applied_at: (r.reward_applied_at as string) ?? null } : null;
    },
    async insertCode(userId, code) {
      const list = mockCollection("referral_codes");
      if (list.some((x) => x.code === code || x.user_id === userId)) return false;
      mockWrite((d) => (d.collections.referral_codes ??= []).push({ id: userId, user_id: userId, code, reward_applied_at: null }));
      return true;
    },
    async findOwner(code) {
      const r = mockCollection("referral_codes").find((x) => x.code === code);
      return (r?.user_id as string | undefined) ?? null;
    },
    async addReferral(referredId, referrerId) {
      if (referredId === referrerId) return;
      if (mockCollection("referrals").some((x) => x.referred_id === referredId)) return;
      mockWrite((d) => (d.collections.referrals ??= []).push({ id: referredId, referred_id: referredId, referrer_id: referrerId }));
    },
    async referrerOf(referredId) {
      const r = mockCollection("referrals").find((x) => x.referred_id === referredId);
      return (r?.referrer_id as string | undefined) ?? null;
    },
    async confirmedCount(userId) {
      // En el modo de prueba no hay confirmación de email: cuentan todos.
      return mockCollection("referrals").filter((x) => x.referrer_id === userId).length;
    },
    async markApplied(userId) {
      mockWrite((d) => {
        const r = (d.collections.referral_codes ?? []).find((x) => x.user_id === userId);
        if (r && !r.reward_applied_at) r.reward_applied_at = new Date().toISOString();
      });
    },
    async emailOf(userId) {
      const u = mockCollection("users").find((x) => x.id === userId);
      return u ? String(u.email) : null;
    },
  };
}

export function getReferralStore(): ReferralStore {
  const mode = authMode();
  if (mode === "supabase") return supabaseStore();
  if (mode === "mock") return mockStore();
  throw new ConfigError("Supabase");
}
