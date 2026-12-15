import { authMode, paymentsMode } from "@/lib/env";

export function TestModeBanner() {
  const auth = authMode();
  const pay = paymentsMode();
  if (auth !== "mock" && pay !== "mock") return null;
  const parts = [
    auth === "mock" && "usuarios y datos simulados (sin Supabase)",
    pay === "mock" && "pagos simulados (sin Stripe)",
  ].filter(Boolean);
  return (
    <div
      role="status"
      className="no-print border-b-2 border-amber-400 bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-950"
    >
      <span className="mr-2 rounded bg-amber-500 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
        Modo de prueba
      </span>
      {parts.join(" · ")}. Nada de lo que hagas aquí es real.
    </div>
  );
}

export function ConfigMissingNotice() {
  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="text-xl font-bold">Configuración incompleta</h1>
      <p className="mt-2 text-sm text-slate-600">
        Faltan variables de entorno de Supabase o Stripe y el modo de prueba
        está desactivado en este entorno. Revisa la configuración del despliegue.
      </p>
    </div>
  );
}
