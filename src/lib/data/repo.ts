import "server-only";
import crypto from "node:crypto";
import { authMode, ConfigError } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { mockCollection, mockWrite, type Row } from "@/lib/mock/db";

/**
 * Capa de acceso a datos de las herramientas. Cada repositorio está ligado a
 * un usuario: todas las operaciones filtran por user_id y, en Supabase, además
 * el RLS impide leer o escribir filas ajenas (doble barrera).
 */
export type TableName =
  | "tasks"
  | "habits"
  | "habit_logs"
  | "invoices"
  | "transactions"
  | "investments"
  | "notes"
  | "appointments"
  | "recurring_invoices"
  | "invoice_reminders"
  | "projects"
  | "time_entries"
  | "crm_leads"
  | "products"
  | "stock_moves"
  | "team_access";

export const ALL_TABLES: TableName[] = [
  "tasks",
  "habits",
  "habit_logs",
  "invoices",
  "transactions",
  "investments",
  "notes",
  "appointments",
  "recurring_invoices",
  "invoice_reminders",
  "projects",
  "time_entries",
  "crm_leads",
  "products",
  "stock_moves",
  "team_access",
];

export type Filter = { column: string; op: "eq" | "gte" | "lte" | "lt"; value: string | number | boolean };
export type ListOptions = {
  filters?: Filter[];
  orderBy?: string;
  ascending?: boolean;
  limit?: number;
};

export interface Repo {
  list<T>(table: TableName, opts?: ListOptions): Promise<T[]>;
  get<T>(table: TableName, id: string): Promise<T | null>;
  insert<T>(table: TableName, values: Record<string, unknown>): Promise<T>;
  update<T>(table: TableName, id: string, values: Record<string, unknown>): Promise<T | null>;
  remove(table: TableName, id: string): Promise<void>;
  /** Borra varias filas que cumplan los filtros. */
  removeWhere(table: TableName, filters: Filter[]): Promise<void>;
}

const MAX_ROWS = 5000;

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  return a < b ? -1 : 1;
}

function matches(row: Row, f: Filter): boolean {
  const v = row[f.column] as string | number | boolean;
  switch (f.op) {
    case "eq":
      return v === f.value;
    case "gte":
      return v !== null && v !== undefined && v >= f.value;
    case "lte":
      return v !== null && v !== undefined && v <= f.value;
    case "lt":
      return v !== null && v !== undefined && v < f.value;
  }
}

function mockRepo(userId: string): Repo {
  const mine = (table: TableName) => mockCollection(table).filter((r) => r.user_id === userId);
  return {
    async list<T>(table: TableName, opts: ListOptions = {}) {
      let rows = mine(table).filter((r) => (opts.filters ?? []).every((f) => matches(r, f)));
      if (opts.orderBy) {
        const k = opts.orderBy;
        rows = [...rows].sort((a, b) => compare(a[k], b[k]) * (opts.ascending === false ? -1 : 1));
      }
      return structuredClone(rows.slice(0, opts.limit ?? MAX_ROWS)) as T[];
    },
    async get<T>(table: TableName, id: string) {
      const r = mine(table).find((x) => x.id === id);
      return r ? (structuredClone(r) as T) : null;
    },
    async insert<T>(table: TableName, values: Record<string, unknown>) {
      const row: Row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...values, user_id: userId };
      mockWrite((db) => (db.collections[table] ??= []).push(row));
      return structuredClone(row) as T;
    },
    async update<T>(table: TableName, id: string, values: Record<string, unknown>) {
      return mockWrite((db) => {
        const r = (db.collections[table] ?? []).find((x) => x.id === id && x.user_id === userId);
        if (!r) return null;
        Object.assign(r, values, { id, user_id: userId });
        return structuredClone(r) as T;
      });
    },
    async remove(table: TableName, id: string) {
      mockWrite((db) => {
        db.collections[table] = (db.collections[table] ?? []).filter(
          (x) => !(x.id === id && x.user_id === userId),
        );
      });
    },
    async removeWhere(table: TableName, filters: Filter[]) {
      mockWrite((db) => {
        db.collections[table] = (db.collections[table] ?? []).filter(
          (x) => !(x.user_id === userId && filters.every((f) => matches(x, f))),
        );
      });
    },
  };
}

type Db = Awaited<ReturnType<typeof createSupabaseServerClient>> | ReturnType<typeof createSupabaseAdminClient>;

function supabaseRepo(userId: string, db: Db): Repo {
  const fail = (table: string, error: { message: string }) => {
    throw new Error(`[repo] ${table}: ${error.message}`);
  };
  return {
    async list<T>(table: TableName, opts: ListOptions = {}) {
      let q = db.from(table).select("*").eq("user_id", userId);
      for (const f of opts.filters ?? []) q = q.filter(f.column, f.op, f.value);
      if (opts.orderBy) q = q.order(opts.orderBy, { ascending: opts.ascending !== false });
      const { data, error } = await q.limit(opts.limit ?? MAX_ROWS);
      if (error) fail(table, error);
      return (data ?? []) as T[];
    },
    async get<T>(table: TableName, id: string) {
      const { data, error } = await db.from(table).select("*").eq("user_id", userId).eq("id", id).maybeSingle();
      if (error) fail(table, error);
      return (data as T | null) ?? null;
    },
    async insert<T>(table: TableName, values: Record<string, unknown>) {
      const { data, error } = await db
        .from(table)
        .insert({ ...values, user_id: userId })
        .select("*")
        .single();
      if (error) fail(table, error);
      return data as T;
    },
    async update<T>(table: TableName, id: string, values: Record<string, unknown>) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, user_id: _uid, ...rest } = values;
      const { data, error } = await db
        .from(table)
        .update(rest)
        .eq("user_id", userId)
        .eq("id", id)
        .select("*")
        .maybeSingle();
      if (error) fail(table, error);
      return (data as T | null) ?? null;
    },
    async remove(table: TableName, id: string) {
      const { error } = await db.from(table).delete().eq("user_id", userId).eq("id", id);
      if (error) fail(table, error);
    },
    async removeWhere(table: TableName, filters: Filter[]) {
      let q = db.from(table).delete().eq("user_id", userId);
      for (const f of filters) q = q.filter(f.column, f.op, f.value);
      const { error } = await q;
      if (error) fail(table, error);
    },
  };
}

export async function getRepo(userId: string): Promise<Repo> {
  const mode = authMode();
  if (mode === "supabase") return supabaseRepo(userId, await createSupabaseServerClient());
  if (mode === "mock") return mockRepo(userId);
  throw new ConfigError("Supabase");
}

/**
 * Repositorio del sistema para un usuario, sin su sesión (salta el RLS con la
 * clave de servicio). Solo para acciones públicas muy acotadas, como aceptar
 * un presupuesto desde su enlace. Sigue filtrando siempre por user_id.
 */
export function getSystemRepo(userId: string): Repo {
  const mode = authMode();
  if (mode === "supabase") return supabaseRepo(userId, createSupabaseAdminClient());
  if (mode === "mock") return mockRepo(userId);
  throw new ConfigError("Supabase");
}
