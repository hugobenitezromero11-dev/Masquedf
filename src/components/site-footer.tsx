import Link from "next/link";
import { BRAND, whatsappUrl } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {BRAND.name}{BRAND.owner !== BRAND.name ? ` · ${BRAND.owner}` : ""} · {BRAND.city}</p>
        <nav aria-label="Enlaces del pie" className="flex flex-wrap gap-4">
          <Link href="/herramientas-gratis" className="hover:text-slate-900">Herramientas gratis</Link>
          <Link href="/guias" className="hover:text-slate-900">Guías</Link>
          <Link href="/modelo-factura" className="hover:text-slate-900">Modelos de factura</Link>
          <Link href="/alternativa-holded-quipu" className="hover:text-slate-900">Alternativa a Holded y Quipu</Link>
          <Link href="/en" hrefLang="en" className="hover:text-slate-900">English</Link>
          <Link href="/privacidad" className="hover:text-slate-900">Privacidad</Link>
          <Link href="/terminos" className="hover:text-slate-900">Términos de uso</Link>
          <Link href="/verifactu" className="hover:text-slate-900">VERI*FACTU</Link>
          <Link href="/novedades" className="hover:text-slate-900">Novedades</Link>
          <Link href="/cookies" className="hover:text-slate-900">Cookies</Link>
          <Link href="/aviso-legal" className="hover:text-slate-900">Aviso legal</Link>
          <Link href="/contacto" className="hover:text-slate-900">Contacto</Link>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-slate-900">WhatsApp {BRAND.phone}</a>
        </nav>
      </div>
    </footer>
  );
}
