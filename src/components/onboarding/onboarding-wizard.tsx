"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { formatCents, parseAmountToCents } from "@/lib/money";
import { computeTotals, IRPF_RATES, VAT_RATES, type DocKind, type Party } from "@/lib/tools/invoice";
import { ACCENTS, TEMPLATES, type Brand, type TemplateId } from "@/lib/tools/invoice-brand";
import { logoToDataUrl, ScaledPreview } from "@/components/invoice/brand-fields";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { cx, inputClass } from "@/components/ui";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

export type WizardDefaults = {
  issuer: Party & Brand;
  numbers: Record<DocKind, string>;
  today: string;
  due: string;
  irpf: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  { id: "datos", label: "Tus datos", emoji: "🪪" },
  { id: "marca", label: "Tu marca", emoji: "🎨" },
  { id: "cliente", label: "Tu cliente", emoji: "🤝" },
  { id: "factura", label: "Tu factura", emoji: "🧾" },
] as const;

/* ---------- Validación ligera en el navegador (el servidor valida todo otra vez) ---------- */

const LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";
function nifOk(raw: string): boolean {
  const s = raw.replace(/[\s.-]/g, "").toUpperCase();
  if (/^\d{8}[A-Z]$/.test(s)) return LETTERS[Number(s.slice(0, 8)) % 23] === s[8];
  if (/^[XYZ]\d{7}[A-Z]$/.test(s)) return LETTERS[Number("XYZ".indexOf(s[0]) + s.slice(1, 8)) % 23] === s[8];
  return /^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/.test(s); // CIF: forma correcta (la letra la revisa el servidor)
}
const emailOk = (s: string) => !s || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

/* ---------- Piezas de interfaz ---------- */

function Input({
  label,
  hint,
  error,
  className,
  ...props
}: React.ComponentProps<"input"> & { label: string; hint?: string; error?: string }) {
  const id = props.id ?? props.name ?? label;
  return (
    <div className={cx("space-y-1", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cx(inputClass, "py-2.5 transition focus:outline-none focus:ring-4 focus:ring-brand-100")}
      />
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="e"
            id={`${id}-err`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs font-medium text-red-600"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p key="h" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-slate-500">
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Choice({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        "relative rounded-xl border px-3 py-2.5 text-left text-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
        active ? "border-brand-500 bg-brand-50 text-brand-900 shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
        className,
      )}
    >
      {children}
      {active && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white shadow"
          aria-hidden
        >
          ✓
        </motion.span>
      )}
    </motion.button>
  );
}

function Stepper({ step }: { step: number }) {
  const pct = step <= 0 ? 0 : Math.min(100, ((step - 1) / (STEPS.length - 1)) * 100);
  return (
    <div className="relative">
      <div className="absolute left-5 right-5 top-5 h-1 rounded-full bg-slate-200" aria-hidden>
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 via-fuchsia-500 to-sky-500"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </div>
      <ol className="relative flex justify-between">
        {STEPS.map((s, i) => {
          const n = i + 1;
          const done = step > n;
          const current = step === n;
          return (
            <li key={s.id} className="flex flex-col items-center gap-1.5" aria-current={current ? "step" : undefined}>
              <motion.span
                initial={false}
                animate={{ scale: current ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className={cx(
                  "grid size-10 place-items-center rounded-full border-2 text-base shadow-sm transition-colors",
                  done ? "border-brand-600 bg-brand-600 text-white" : current ? "border-brand-500 bg-white" : "border-slate-200 bg-white text-slate-400",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {done ? (
                    <motion.svg key="ok" viewBox="0 0 24 24" className="size-5" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}>
                      <motion.path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      />
                    </motion.svg>
                  ) : (
                    <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} aria-hidden>
                      {s.emoji}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
              <span className={cx("text-xs font-semibold", current ? "text-slate-900" : done ? "text-brand-700" : "text-slate-400")}>{s.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------- Asistente ---------- */

export function OnboardingWizard({ action, defaults }: { action: Action; defaults: WizardDefaults }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [state, formAction, pending] = useActionState(action, initialActionResult);

  const [issuer, setIssuer] = useState<Party & Brand>(defaults.issuer);
  const [client, setClient] = useState<Party>({ name: "", tax_id: "", address: "", email: "" });
  const [kind, setKind] = useState<DocKind>("factura");
  const [concept, setConcept] = useState("");
  const [price, setPrice] = useState("");
  const [vat, setVat] = useState(21);
  const [irpf, setIrpf] = useState(defaults.irpf);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [logoBusy, setLogoBusy] = useState(false);
  const logoInput = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const up = <K extends keyof (Party & Brand)>(k: K, v: (Party & Brand)[K]) => setIssuer((p) => ({ ...p, [k]: v }));
  const upClient = (k: keyof Party, v: string) => setClient((p) => ({ ...p, [k]: v }));

  const cents = parseAmountToCents(price);
  const lines = useMemo(
    () => [{ description: concept.trim() || "Servicio profesional", quantity: 1, unit_price_cents: cents && cents > 0 ? cents : 0 }],
    [concept, cents],
  );
  const totals = useMemo(() => computeTotals(lines, vat, irpf), [lines, vat, irpf]);

  // Si el servidor devuelve un error de un campo, volvemos al paso donde está.
  useEffect(() => {
    if (state.ok || !state.fieldErrors) return;
    const keys = Object.keys(state.fieldErrors);
    const target = keys.some((k) => k.startsWith("issuer")) ? 1 : keys.some((k) => k.startsWith("client")) ? 3 : 4;
    setDir(-1);
    setStep(target);
  }, [state]);

  function validate(s: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!issuer.name.trim()) e.name = "Escribe tu nombre o el de tu empresa.";
      if (!issuer.tax_id.trim()) e.tax_id = "Tu NIF es obligatorio en las facturas.";
      else if (!nifOk(issuer.tax_id)) e.tax_id = "Revisa el NIF: la letra no cuadra.";
      if (!issuer.address.trim()) e.address = "La dirección es obligatoria en las facturas.";
      if (!emailOk(issuer.email)) e.email = "Email no válido.";
    }
    if (s === 3) {
      if (!client.name.trim()) e.c_name = "¿A quién le facturas?";
      if (client.tax_id.trim() && !nifOk(client.tax_id)) e.c_tax_id = "Revisa el NIF del cliente.";
      if (!emailOk(client.email)) e.c_email = "Email no válido.";
    }
    if (s === 4) {
      if (!concept.trim()) e.concept = "Describe qué has hecho o vendido.";
      if (!cents || cents <= 0) e.price = "Pon un importe mayor que 0.";
    }
    return e;
  }

  function go(to: number) {
    if (to > step) {
      const e = validate(step);
      setErrors(e);
      if (Object.keys(e).length) return;
    } else setErrors({});
    setDir(to > step ? 1 : -1);
    setStep(to);
    panel.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (step < STEPS.length) {
      e.preventDefault();
      go(step + 1);
      return;
    }
    const v = validate(step);
    setErrors(v);
    if (Object.keys(v).length) e.preventDefault();
  }

  async function onLogo(file: File) {
    setLogoBusy(true);
    setErrors((p) => ({ ...p, logo: "" }));
    try {
      up("logo", await logoToDataUrl(file));
    } catch (err) {
      setErrors((p) => ({ ...p, logo: err instanceof Error ? err.message : "No se ha podido usar la imagen." }));
    } finally {
      setLogoBusy(false);
      if (logoInput.current) logoInput.current.value = "";
    }
  }

  const slide: Variants = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 48, filter: "blur(6px)" }),
    center: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE } },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -48, filter: "blur(6px)", transition: { duration: 0.25, ease: EASE } }),
  };
  const stagger: Variants = { center: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
  const item: Variants = { enter: { opacity: 0, y: 12 }, center: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } };

  const number = defaults.numbers[kind];
  const docView = {
    kind,
    number,
    issue_date: defaults.today,
    due_date: kind === "factura" ? defaults.due : null,
    issuer,
    client: client.name ? client : { ...client, name: "Nombre de tu cliente" },
    lines,
    vat_rate: vat,
    irpf_rate: irpf,
    notes: "",
    totals,
  };

  /* ---------- Pantalla de bienvenida ---------- */
  if (step === 0) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
        <Aurora />
        <motion.div
          className="relative mx-auto max-w-2xl text-center"
          initial="enter"
          animate="center"
          variants={{ center: { transition: { staggerChildren: 0.09 } } }}
        >
          <motion.p variants={item} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white/90 ring-1 ring-white/20">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden /> 2 minutos · 4 pasos
          </motion.p>
          <motion.h1 variants={item} className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Vamos a dejar tu primera factura{" "}
            <span className="bg-gradient-to-r from-fuchsia-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">lista para enviar</span>
          </motion.h1>
          <motion.p variants={item} className="mx-auto mt-4 max-w-lg text-white/75">
            Lo que rellenes ahora se guarda y se usará en todas tus facturas. Verás cómo queda en directo mientras escribes.
          </motion.p>
          <motion.ul variants={item} className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map((s, i) => (
              <motion.li
                key={s.id}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.45 + i * 0.08, duration: 0.5, ease: EASE }}
                whileHover={reduce ? undefined : { y: -4 }}
                className="rounded-2xl bg-white/5 px-3 py-3 ring-1 ring-white/10 backdrop-blur sm:py-4"
              >
                <span className="text-2xl" aria-hidden>{s.emoji}</span>
                <span className="mt-1 block text-sm font-semibold">{s.label}</span>
              </motion.li>
            ))}
          </motion.ul>
          <motion.div variants={item} className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <motion.button
              type="button"
              onClick={() => go(1)}
              whileHover={reduce ? undefined : { scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-3 text-base font-semibold text-slate-900 shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-brand-100/70 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden />
              <span className="relative">Empezar</span>
              <span className="relative transition-transform group-hover:translate-x-1" aria-hidden>→</span>
            </motion.button>
            <Link href="/panel" className="text-sm font-medium text-white/70 underline-offset-4 hover:text-white hover:underline">
              Ahora no, lo haré luego
            </Link>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  /* ---------- Pasos ---------- */
  const isLast = step === STEPS.length;
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
      <div ref={panel} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <Stepper step={step} />

        <div className="relative mt-8 min-h-[22rem]">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
              <motion.div variants={stagger} initial="enter" animate="center" className="space-y-5">
                {step === 1 && (
                  <>
                    <Header n={1} title="¿Quién emite las facturas?" text="Tus datos fiscales salen en cada factura. Hacienda exige nombre, NIF y dirección." variants={item} />
                    <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
                      <Input label="Nombre y apellidos o razón social" value={issuer.name} onChange={(e) => up("name", e.target.value)} error={errors.name} autoComplete="name" className="sm:col-span-2" autoFocus />
                      <Input label="NIF / CIF" value={issuer.tax_id} onChange={(e) => up("tax_id", e.target.value.toUpperCase())} error={errors.tax_id} placeholder="12345678Z" autoComplete="off" />
                      <Input label="Teléfono (opcional)" value={issuer.phone} onChange={(e) => up("phone", e.target.value)} type="tel" autoComplete="tel" />
                      <Input label="Dirección fiscal" value={issuer.address} onChange={(e) => up("address", e.target.value)} error={errors.address} placeholder="Calle, número, CP y ciudad" autoComplete="street-address" className="sm:col-span-2" />
                      <Input label="Email (opcional)" value={issuer.email} onChange={(e) => up("email", e.target.value)} error={errors.email} type="email" autoComplete="email" className="sm:col-span-2" />
                    </motion.div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Header n={2} title="Dale tu toque" text="Sube tu logo y elige color y estilo. Todo es opcional: sin logo usamos tus iniciales." variants={item} />
                    <motion.div variants={item} className="flex items-center gap-4">
                      <motion.button
                        type="button"
                        whileHover={reduce ? undefined : { scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => logoInput.current?.click()}
                        className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                        aria-label={issuer.logo ? "Cambiar logo" : "Subir logo"}
                      >
                        <AnimatePresence mode="wait">
                          {logoBusy ? (
                            <motion.span key="busy" className="size-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" exit={{ opacity: 0 }} />
                          ) : issuer.logo ? (
                            <motion.img key={issuer.logo.slice(-24)} src={issuer.logo} alt="" className="max-h-20 max-w-20 object-contain" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} />
                          ) : (
                            <motion.span key="empty" className="text-center text-xs font-medium" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                              <span className="block text-2xl" aria-hidden>⬆️</span>Tu logo
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                      <div className="text-sm text-slate-600">
                        <p className="font-medium text-slate-800">{issuer.logo ? "¡Queda genial!" : "PNG, JPG, WEBP o SVG"}</p>
                        <p>Lo reducimos solo para que el PDF pese poco.</p>
                        {issuer.logo && (
                          <button type="button" onClick={() => up("logo", "")} className="mt-1 text-xs font-semibold text-red-600 hover:underline">
                            Quitar logo
                          </button>
                        )}
                        {errors.logo && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.logo}</p>}
                      </div>
                      <input ref={logoInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => e.target.files?.[0] && void onLogo(e.target.files[0])} />
                    </motion.div>
                    <motion.fieldset variants={item}>
                      <legend className="text-sm font-medium text-slate-700">Color</legend>
                      <div className="mt-2 flex flex-wrap gap-2.5">
                        {ACCENTS.map((a) => {
                          const on = issuer.color.toLowerCase() === a.hex;
                          return (
                            <motion.button
                              key={a.hex}
                              type="button"
                              aria-label={a.label}
                              aria-pressed={on}
                              whileHover={reduce ? undefined : { scale: 1.12 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => up("color", a.hex)}
                              className="relative size-9 rounded-full shadow-sm ring-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
                              style={{ background: a.hex }}
                            >
                              {on && (
                                <motion.span layoutId="accent-ring" className="absolute -inset-1.5 rounded-full border-2" style={{ borderColor: a.hex }} transition={{ type: "spring", stiffness: 380, damping: 28 }} />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.fieldset>
                    <motion.fieldset variants={item}>
                      <legend className="text-sm font-medium text-slate-700">Estilo</legend>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {TEMPLATES.map((t) => (
                          <Choice key={t.id} active={issuer.template === t.id} onClick={() => up("template", t.id as TemplateId)}>
                            <span className="block font-semibold">{t.label}</span>
                            <span className="block text-xs text-slate-500">{t.hint}</span>
                          </Choice>
                        ))}
                      </div>
                    </motion.fieldset>
                    <motion.div variants={item}>
                      <Input label="Nombre comercial (opcional)" value={issuer.trade_name} onChange={(e) => up("trade_name", e.target.value)} placeholder="Si usas una marca distinta a tu nombre" />
                    </motion.div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <Header n={3} title="¿A quién le facturas?" text="Tu primer cliente. La próxima vez solo tendrás que elegirlo." variants={item} />
                    <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
                      <Input label="Nombre o empresa" value={client.name} onChange={(e) => upClient("name", e.target.value)} error={errors.c_name} className="sm:col-span-2" autoFocus />
                      <Input label="NIF / CIF" value={client.tax_id} onChange={(e) => upClient("tax_id", e.target.value.toUpperCase())} error={errors.c_tax_id} hint="Obligatorio si es una empresa o autónomo" />
                      <Input label="Email (opcional)" value={client.email} onChange={(e) => upClient("email", e.target.value)} error={errors.c_email} type="email" hint="Para enviarle la factura" />
                      <Input label="Dirección" value={client.address} onChange={(e) => upClient("address", e.target.value)} placeholder="Calle, número, CP y ciudad" className="sm:col-span-2" />
                    </motion.div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <Header n={4} title="Tu primera factura" text="Un concepto y un importe. Los impuestos y el total se calculan solos." variants={item} />
                    <motion.div variants={item} className="grid grid-cols-2 gap-2">
                      <Choice active={kind === "factura"} onClick={() => setKind("factura")}>
                        <span className="block font-semibold">🧾 Factura</span>
                        <span className="block text-xs text-slate-500">Ya has hecho el trabajo</span>
                      </Choice>
                      <Choice active={kind === "presupuesto"} onClick={() => setKind("presupuesto")}>
                        <span className="block font-semibold">✍️ Presupuesto</span>
                        <span className="block text-xs text-slate-500">Para probar o para cotizar</span>
                      </Choice>
                    </motion.div>
                    <motion.div variants={item} className="grid gap-4 sm:grid-cols-5">
                      <Input label="Concepto" value={concept} onChange={(e) => setConcept(e.target.value)} error={errors.concept} placeholder="Diseño de logotipo" className="sm:col-span-3" autoFocus />
                      <Input label="Importe sin IVA" value={price} onChange={(e) => setPrice(e.target.value)} error={errors.price} inputMode="decimal" placeholder="300,00 €" className="sm:col-span-2" />
                    </motion.div>
                    <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
                      <fieldset>
                        <legend className="text-sm font-medium text-slate-700">IVA</legend>
                        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                          {VAT_RATES.map((r) => (
                            <Choice key={r} active={vat === r} onClick={() => setVat(r)} className="whitespace-nowrap px-0 text-center text-xs font-semibold sm:text-sm">
                              {r} %
                            </Choice>
                          ))}
                        </div>
                      </fieldset>
                      <fieldset>
                        <legend className="text-sm font-medium text-slate-700">Retención IRPF</legend>
                        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                          {IRPF_RATES.map((r) => (
                            <Choice key={r} active={irpf === r} onClick={() => setIrpf(r)} className="whitespace-nowrap px-0 text-center text-xs font-semibold sm:text-sm">
                              {r} %
                            </Choice>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">15 % lo normal · 7 % tus 3 primeros años · 0 % a particulares</p>
                      </fieldset>
                    </motion.div>
                    <motion.div variants={item} className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-4 text-white">
                      <span className="text-sm text-white/70">Total a cobrar</span>
                      <motion.span key={totals.total_cents} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-2xl font-bold tabular-nums">
                        {formatCents(totals.total_cents)}
                      </motion.span>
                    </motion.div>
                    {kind === "factura" && (
                      <motion.p variants={item} className="text-xs text-slate-500">
                        Se creará la factura <strong>{number}</strong> con fecha de hoy y vencimiento a 30 días. Podrás descargarla en PDF y enviársela a tu cliente.
                      </motion.p>
                    )}
                  </>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {state.error && (
            <motion.p role="alert" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {state.error}
              {state.fieldErrors && ` ${Object.values(state.fieldErrors)[0] ?? ""}`}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button type="button" onClick={() => go(step - 1)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
            ← Atrás
          </button>
          <div className="flex items-center gap-3">
            {step === 2 && (
              <button type="button" onClick={() => go(3)} className="text-sm font-medium text-slate-500 hover:text-slate-800">
                Saltar
              </button>
            )}
            <motion.button
              type="submit"
              disabled={pending}
              whileHover={reduce || pending ? undefined : { scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={cx(
                "relative inline-flex items-center gap-2 overflow-hidden rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-70",
                isLast ? "bg-gradient-to-r from-brand-600 via-fuchsia-600 to-sky-600" : "bg-slate-900 hover:bg-slate-800",
              )}
            >
              {pending ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden /> Creando…
                </>
              ) : isLast ? (
                <>Crear mi {kind === "factura" ? "factura" : "presupuesto"} ✨</>
              ) : (
                <>Siguiente →</>
              )}
            </motion.button>
          </div>
        </div>

        {isLast && <HiddenFields issuer={issuer} client={client} kind={kind} number={number} today={defaults.today} due={defaults.due} lines={[{ description: concept.trim(), quantity: "1", unit_price: price }]} vat={vat} irpf={irpf} />}
      </div>

      <motion.aside
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
        className="lg:sticky lg:top-24"
        aria-label="Vista previa de tu factura"
      >
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-100 via-white to-brand-50 p-3 shadow-inner ring-1 ring-slate-200 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Vista previa en directo
            </span>
            <span className="text-xs text-slate-500">Así la verá tu cliente</span>
          </div>
          <motion.div
            key={`${issuer.template}-${issuer.color}`}
            initial={reduce ? false : { opacity: 0.6, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200/70"
          >
            <ScaledPreview>
              <InvoiceDocument d={docView} />
            </ScaledPreview>
          </motion.div>
        </div>
      </motion.aside>
    </form>
  );
}

function Header({ n, title, text, variants }: { n: number; title: string; text: string; variants: Variants }) {
  return (
    <motion.div variants={variants}>
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Paso {n} de {STEPS.length}</p>
      <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
      <p className="mt-1 text-slate-600">{text}</p>
    </motion.div>
  );
}

function HiddenFields(p: {
  issuer: Party & Brand;
  client: Party;
  kind: DocKind;
  number: string;
  today: string;
  due: string;
  lines: { description: string; quantity: string; unit_price: string }[];
  vat: number;
  irpf: number;
}) {
  const fields: Record<string, string> = {
    onboarding: "1",
    kind: p.kind,
    number: p.number,
    issue_date: p.today,
    due_date: p.kind === "factura" ? p.due : "",
    lines: JSON.stringify(p.lines),
    tax: "iva",
    vat_rate: String(p.vat),
    irpf_rate: String(p.irpf),
    notes: "",
  };
  for (const [k, v] of Object.entries(p.issuer)) fields[`issuer.${k}`] = String(v ?? "");
  for (const [k, v] of Object.entries(p.client)) fields[`client.${k}`] = String(v ?? "");
  return (
    <>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
    </>
  );
}

/** Fondo animado de la bienvenida: manchas de color que flotan despacio. */
function Aurora() {
  const reduce = useReducedMotion();
  const blobs = [
    { c: "bg-fuchsia-500/40", pos: "-left-24 -top-24", d: 14 },
    { c: "bg-sky-500/40", pos: "-right-20 top-10", d: 18 },
    { c: "bg-brand-500/50", pos: "left-1/3 -bottom-32", d: 16 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className={cx("absolute size-80 rounded-full blur-3xl", b.c, b.pos)}
          animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 25, 0], scale: [1, 1.1, 0.95, 1] }}
          transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,rgba(2,6,23,0.6)_70%)]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:40px_40px]" />
    </div>
  );
}
