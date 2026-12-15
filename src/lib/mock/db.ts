import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Base de datos SIMULADA para el modo de prueba: un fichero JSON local en
 * .mock-data/db.json (ignorado por git). Solo para desarrollo.
 */
export type Row = Record<string, unknown> & { id: string };
export type MockData = { collections: Record<string, Row[]> };

const FILE = path.join(process.cwd(), ".mock-data", "db.json");

type G = typeof globalThis & { __despachoMockDb?: MockData };
const g = globalThis as G;

function load(): MockData {
  if (g.__despachoMockDb) return g.__despachoMockDb;
  try {
    g.__despachoMockDb = JSON.parse(fs.readFileSync(FILE, "utf8")) as MockData;
  } catch {
    g.__despachoMockDb = { collections: {} };
  }
  return g.__despachoMockDb;
}

function persist(data: MockData) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export function mockCollection(name: string): Row[] {
  const data = load();
  return (data.collections[name] ??= []);
}

/** Aplica un cambio y lo guarda en disco. */
export function mockWrite<T>(fn: (data: MockData) => T): T {
  const data = load();
  const result = fn(data);
  persist(data);
  return result;
}
