import Link from "next/link";
import { ButtonLink } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white"
      >
        D
      </span>
      <span>Despacho</span>
    </Link>
  );
}

export async function SiteHeader() {
  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost">Entrar</ButtonLink>
          <ButtonLink href="/registro">Empezar</ButtonLink>
        </nav>
      </div>
    </header>
  );
}
