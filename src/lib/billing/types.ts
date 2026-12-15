export type SubscriptionRecord = {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  price_id: string | null;
  updated_at: string;
};

/** Almacén de suscripciones. Las escrituras solo ocurren en el servidor. */
export interface SubscriptionStore {
  getByUserId(userId: string): Promise<SubscriptionRecord | null>;
  findUserIdByCustomerId(customerId: string): Promise<string | null>;
  /** Crea o actualiza (por user_id) solo los campos indicados. */
  upsert(userId: string, fields: Partial<Omit<SubscriptionRecord, "user_id">>): Promise<void>;
}
