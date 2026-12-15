import { STATUS_LABEL } from "@/lib/tools/invoice";
import { cx } from "./ui";

const STATUS_STYLE: Record<string, string> = {
  pendiente: "bg-amber-50 text-amber-900 ring-amber-200",
  pagada: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  aceptado: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  rechazado: "bg-slate-100 text-slate-700 ring-slate-200",
  anulada: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function StatusBadge({ status, overdue }: { status: string; overdue?: boolean }) {
  return (
    <span
      className={cx(
        "rounded px-1.5 py-0.5 text-xs ring-1",
        overdue ? "bg-red-50 text-red-800 ring-red-200" : STATUS_STYLE[status],
      )}
    >
      {overdue ? "Vencida" : (STATUS_LABEL[status] ?? status)}
    </span>
  );
}
