import { Title3D } from "@/components/motion/title-3d";
import Link from "next/link";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { LazyVideo } from "./lazy-video";
import { MINUTE_VIDEO } from "@/lib/minute-video";
import { Icon3D, type Tone } from "@/components/icon-3d";
import { IconBroom, IconCalc, IconCalendar, IconChart, IconCheck, IconConvert, IconInvoice, IconMic, IconSparkles, IconWrench } from "@/components/icons";
import { Reveal } from "./reveal";

/** Todo lo que incluye la suscripción (y, por tanto, la prueba gratis). */
const TOOLS = [
  { icon: IconSparkles, tone: "fuchsia", name: "Asistente con IA", text: "Redacta emails, traduce y resume" },
  { icon: IconInvoice, tone: "indigo", name: "Facturas con tu logo", text: "En PDF, listas para enviar" },
  { icon: IconChart, tone: "sky", name: "Finanzas", text: "Ingresos, gastos e IVA del trimestre" },
  { icon: IconCheck, tone: "emerald", name: "Tareas y hábitos", text: "Con recordatorios y rachas" },
  { icon: IconCalendar, tone: "amber", name: "Notas y citas", text: "Aviso antes de cada cita" },
  { icon: IconConvert, tone: "violet", name: "Convertir archivos", text: "26 formatos: PDF, Word, Excel…" },
  { icon: IconMic, tone: "pink", name: "Voz a texto", text: "Dicta y transcribe al momento" },
  { icon: IconCalc, tone: "teal", name: "Calculadoras", text: "IVA, IRPF, precio por hora…" },
  { icon: IconWrench, tone: "rose", name: "Utilidades", text: "QR, imágenes, MP3, contraseñas" },
  { icon: IconBroom, tone: "slate", name: "Limpiar datos", text: "Ordena tus Excel y CSV" },
] as const satisfies readonly { icon: unknown; tone: Tone; name: string; text: string }[];

/** Sección de la portada: vídeo de la prueba gratis y lista de herramientas incluidas. */
export function TrialVideo({ open, priceLabel }: { open: boolean; priceLabel: string }) {
  return (
    <section id="prueba-gratis" aria-labelledby="prueba-titulo" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
        <Reveal className="mx-auto w-[15rem] sm:w-[18rem]">
          <div className="rounded-[2.6rem] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-800 p-2.5 shadow-[0_40px_90px_-30px_rgba(192,38,211,0.55)] ring-1 ring-white/10">
            <LazyVideo
              className="aspect-[9/16] w-full rounded-[2.1rem] bg-black object-cover"
              src={MINUTE_VIDEO.src}
              poster={MINUTE_VIDEO.posterWeb}
              autoPlay
              muted
              loop
              controls
              playsInline
              aria-label="Vídeo: Masquedf en 1 minuto, todas las funciones"
            />
          </div>
          <p className="mt-3 text-center text-sm text-slate-500">
            <span aria-hidden="true">🔊</span> Activa el sonido para escucharlo
          </p>
        </Reveal>

        <div>
          <Reveal as="p" className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200">
            <span aria-hidden="true">🎁</span> Prueba gratis · {TRIAL_DAYS} días
          </Reveal>
          <Title3D id="prueba-titulo" className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Pruébalo todo <span className="t3d-hl">gratis</span>
          </Title3D>
          <Reveal as="p" delay={0.14} className="mt-4 max-w-xl text-lg text-slate-600">
            Durante {TRIAL_DAYS} días tienes acceso completo a todas las herramientas. Hoy no pagas nada y puedes cancelar cuando quieras.
          </Reveal>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {TOOLS.map((t, i) => (
              <Reveal as="li" key={t.name} delay={0.05 * i} y={18} className="flex items-start gap-3 card-3d rounded-2xl border border-slate-200 bg-white p-3.5">
                <Icon3D icon={t.icon} tone={t.tone} float={false} />
                <span>
                  <span className="block font-semibold text-slate-900">{t.name}</span>
                  <span className="block text-sm text-slate-500">{t.text}</span>
                </span>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.2} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {open ? (
              <Link
                href="/registro"
                data-track="Empezar prueba (vídeo)"
                className="inline-flex items-center gap-2 btn-3d rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 px-6 py-3.5 font-semibold text-white"
              >
                Empezar prueba gratis <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <span className="inline-flex rounded-xl bg-slate-100 px-6 py-3.5 font-semibold text-slate-600">Muy pronto disponible</span>
            )}
            <span className="text-sm text-slate-500">
              Sin permanencia · Después, {priceLabel}
            </span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
