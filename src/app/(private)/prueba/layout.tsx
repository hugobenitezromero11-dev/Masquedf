import { notFound } from "next/navigation";
import { paymentsMode } from "@/lib/env";

/** Las páginas de pago simulado no existen fuera del modo de prueba. */
export default function MockLayout({ children }: LayoutProps<"/prueba">) {
  if (paymentsMode() !== "mock") notFound();
  return children;
}
