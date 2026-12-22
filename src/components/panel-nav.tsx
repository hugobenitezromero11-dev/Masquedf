"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { IconBox, IconClock, IconHandshake, IconUsers, IconCalc, IconChart, IconChat, IconCheck, IconConvert, IconHome, IconInvoice, IconMic, IconNote, IconSparkles, IconTable } from "./icons";
import { cx } from "./ui";

const items = [
  { href: "/panel", label: "Resumen", icon: IconHome, exact: true },
  { href: "/panel/asistente", label: "Asistente IA", icon: IconChat },
  { href: "/panel/tareas", label: "Tareas y hábitos", icon: IconCheck },
  { href: "/panel/papeles", label: "Foto a un papel", icon: IconNote, isNew: true },
  { href: "/panel/facturas", label: "Facturas", icon: IconInvoice },
  { href: "/panel/proyectos", label: "Proyectos y horas", icon: IconClock, isNew: true },
  { href: "/panel/crm", label: "Clientes (CRM)", icon: IconHandshake, isNew: true },
  { href: "/panel/inventario", label: "Inventario", icon: IconBox, isNew: true },
  { href: "/panel/equipo", label: "Equipo y permisos", icon: IconUsers, isNew: true },
  { href: "/panel/finanzas", label: "Finanzas", icon: IconChart },
  { href: "/panel/notas", label: "Notas y citas", icon: IconNote },
  { href: "/panel/convertir", label: "Convertir archivos", icon: IconConvert },
  { href: "/panel/voz", label: "Voz a texto", icon: IconMic },
  { href: "/panel/calculadoras", label: "Calculadoras", icon: IconCalc },
  { href: "/panel/utilidades", label: "Utilidades", icon: IconSparkles },
  { href: "/panel/datos", label: "Limpiar datos", icon: IconTable },
];

export function PanelNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Herramientas" className="-mx-4 overflow-x-auto px-4 pb-1 lg:mx-0 lg:overflow-visible lg:px-0">
      <LayoutGroup id="panel-nav">
        <ul className="flex gap-1 lg:flex-col">
          {items.map(({ href, label, icon: Icon, exact, isNew }, i) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <motion.li
                key={href}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.035, duration: 0.35 }}
              >
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "group relative flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "text-brand-800" : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-brand-100"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span
                    className={cx(
                      "relative grid h-7 w-7 place-items-center rounded-lg transition-all duration-300 group-hover:scale-110",
                      active ? "bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white shadow-md shadow-brand-500/30" : "bg-slate-100 text-slate-500 group-hover:bg-white",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                  </span>
                  <span className="relative">{label}</span>
                  {isNew && !active && (
                    <span className="relative ml-auto rounded-full bg-fuchsia-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-fuchsia-700">
                      Nuevo
                    </span>
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
