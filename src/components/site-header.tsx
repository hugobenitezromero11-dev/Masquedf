import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ButtonLink } from "./ui";
import { getCurrentUser } from "@/lib/auth/service";
import { authMode, signupsOpen } from "@/lib/env";
import { LogoutButton } from "./logout-button";
import { AnnouncementBar } from "./announcement-bar";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900">
      <span
        aria-hidden="true"
        className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-700 to-fuchsia-600 text-white shadow-md shadow-brand-600/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
      >
        M
        <span className="absolute right-[4px] top-[4px] h-[7px] w-[7px] rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
      </span>
      <span>{BRAND.name}</span>
    </Link>
  );
}

export async function SiteHeader() {
  const user = authMode() === "unconfigured" ? null : await getCurrentUser();
  return (
    <>
    <AnnouncementBar />
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo href={user ? "/panel" : "/"} />
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <ButtonLink href="/panel" variant="ghost">Panel</ButtonLink>
              <ButtonLink href="/cuenta" variant="ghost">Cuenta</ButtonLink>
              <LogoutButton />
            </>
          ) : signupsOpen() ? (
            <>
              <span className="hidden md:block">
                <ButtonLink href="/herramientas-gratis/generador-facturas" variant="ghost" data-track="Factura gratis (cabecera)">Factura gratis</ButtonLink>
              </span>
              <span className="hidden sm:block">
                <ButtonLink href="/herramientas-gratis" variant="ghost">Herramientas gratis</ButtonLink>
              </span>
              <ButtonLink href="/login" variant="ghost">Entrar</ButtonLink>
              <ButtonLink href="/registro" data-track="Empezar (cabecera)">Empezar</ButtonLink>
            </>
          ) : (
            <ButtonLink href="/contacto" variant="secondary">Contacto</ButtonLink>
          )}
        </nav>
      </div>
    </header>
    </>
  );
}
