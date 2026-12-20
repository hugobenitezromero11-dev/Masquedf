/** Accesos de equipo: la gestoría (solo lectura) o un empleado, por enlace privado. */

export type TeamRole = "gestoria" | "empleado";

export type TeamAccess = {
  id: string;
  user_id: string;
  name: string;
  role: TeamRole;
  token: string;
  last_used_at: string | null;
  created_at: string;
};

export const ROLES: Record<TeamRole, { label: string; short: string; can: string[]; cannot: string[] }> = {
  gestoria: {
    label: "Gestoría (solo lectura)",
    short: "Gestoría",
    can: ["Ver facturas, gastos e ingresos por trimestre", "Ver el resumen de IVA y del modelo 130", "Descargar el ZIP del trimestre"],
    cannot: ["Crear, cambiar ni borrar nada"],
  },
  empleado: {
    label: "Empleado",
    short: "Empleado",
    can: ["Apuntar horas en tus proyectos activos", "Añadir contactos al CRM y moverlos de etapa", "Registrar entradas y salidas de stock"],
    cannot: ["Ver tus facturas, importes ni finanzas", "Borrar nada"],
  },
};

export const MAX_TEAM_ACCESSES = 20;

export const teamUrl = (base: string, token: string) => `${base}/equipo/${token}`;
