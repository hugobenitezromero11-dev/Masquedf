import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ButtonLink } from "./ui";
import { getCurrentUser } from "@/lib/auth/service";
import { authMode, signupsOpen } from "@/lib/env";
import { LogoutButton } from "./logout-button";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-bold text-slate-900">
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white"
      >
        M
      </span>
      <span>{BRAND.name}</span>
    </Link>
  );
}

export async function SiteHeader() {
  const user = authMode() === "unconfigured" ? null : await getCurrentUser();
  return (
    <header className="no-print border-b border-slate-200 bg-white">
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
              <ButtonLink href="/login" variant="ghost">Entrar</ButtonLink>
              <ButtonLink href="/registro">Empezar</ButtonLink>
            </>
          ) : (
            <ButtonLink href="/contacto" variant="secondary">Contacto</ButtonLink>
          )}
        </nav>
      </div>
    </header>
  );
}
