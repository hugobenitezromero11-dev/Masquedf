import Link from "next/link";
import { BRAND, SOCIAL, whatsappUrl } from "@/lib/brand";

const COLS: { title: string; links: [string, string][] }[] = [
  {
    title: "Producto",
    links: [
      ["/funciones", "Funciones"],
      ["/masquedf-en-1-minuto", `${BRAND.name} en 1 minuto`],
      ["/novedades", "Novedades"],
      ["/verifactu", "VERI*FACTU"],
      ["/alternativa-holded", "Alternativa a Holded"],
      ["/alternativa-quipu", "Alternativa a Quipu"],
      ["/gestorias", "Para gestorías"],
    ],
  },
  {
    title: "Gratis",
    links: [
      ["/herramientas-gratis", "Herramientas gratis"],
      ["/guias", "Guías para autónomos"],
      ["/plantillas", "Plantillas Excel gratis"],
      ["/estudios/sueldo-neto-autonomos-2027", "Estudio: sueldo neto 2027"],
      ["/calendario-fiscal-2027", "Calendario fiscal 2027"],
      ["/cuota-autonomos", "Cuota de autónomos 2027"],
      ["/sueldo-neto-autonomo", "Sueldo neto de autónomo"],
      ["/salario-neto", "Salario neto: de bruto a neto"],
      ["/iva", "IVA por profesión"],
      ["/autonomos", "Autónomos por comunidad"],
      ["/modelo-factura", "Modelos de factura"],
      ["/calculadoras-para-tu-web", "Calculadoras para tu web"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/privacidad", "Privacidad"],
      ["/terminos", "Términos de uso"],
      ["/cookies", "Cookies"],
      ["/aviso-legal", "Aviso legal"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="no-print aurora-dark mt-auto">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-display text-lg font-bold">
            <span
              aria-hidden="true"
              className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-700 to-fuchsia-600 text-white shadow-[0_8px_20px_-6px_rgba(168,85,247,.7),inset_0_2px_2px_rgba(255,255,255,.4)]"
            >
              M
              <span className="absolute right-[4px] top-[4px] h-[7px] w-[7px] rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            </span>
            {BRAND.name}
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Facturas preparadas para VERI*FACTU, finanzas, gestoría y asistente con IA. Todo lo que necesitas como autónomo, en una sola app.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <Link href="/contacto" className="glass rounded-full px-4 py-1.5 font-medium text-white/85 transition-colors hover:bg-white/15">
              Contacto
            </Link>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="glass rounded-full px-4 py-1.5 font-medium text-white/85 transition-colors hover:bg-white/15">
              WhatsApp {BRAND.phone}
            </a>
            {SOCIAL.map((x) => (
              <a key={x.name} href={x.url} target="_blank" rel="noopener noreferrer me" className="glass rounded-full px-4 py-1.5 font-medium text-white/85 transition-colors hover:bg-white/15">
                {x.name}
              </a>
            ))}
          </div>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/40">{c.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-white/70 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-white/45">
          <p>
            © {new Date().getFullYear()} {BRAND.name}
            {BRAND.owner !== BRAND.name ? ` · ${BRAND.owner}` : ""} · {BRAND.city}
          </p>
          <Link href="/en" hrefLang="en" className="hover:text-white">
            English
          </Link>
        </div>
      </div>
    </footer>
  );
}
