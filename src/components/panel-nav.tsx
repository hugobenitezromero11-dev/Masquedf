"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChart, IconCheck, IconHome, IconInvoice, IconNote, IconTable } from "./icons";
import { cx } from "./ui";

const items = [
  { href: "/panel", label: "Resumen", icon: IconHome, exact: true },
  { href: "/panel/tareas", label: "Tareas y hábitos", icon: IconCheck },
  { href: "/panel/facturas", label: "Facturas", icon: IconInvoice },
  { href: "/panel/datos", label: "Limpiar datos", icon: IconTable },
  { href: "/panel/finanzas", label: "Finanzas", icon: IconChart },
  { href: "/panel/notas", label: "Notas y citas", icon: IconNote },
];

export function PanelNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Herramientas" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium",
                  active ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-100",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
