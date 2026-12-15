import { Spinner } from "@/components/ui";

export default function Loading() {
  return (
    <div role="status" className="flex items-center gap-2 text-sm text-slate-600">
      <Spinner /> Cargando…
    </div>
  );
}
