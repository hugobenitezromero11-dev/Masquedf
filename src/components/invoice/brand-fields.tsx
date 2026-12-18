"use client";

/* eslint-disable @next/next/no-img-element -- vista previa del logo del usuario (data URL) */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ACCENTS, compactIban, ibanValid, MAX_LOGO_CHARS, TEMPLATES, type Brand, type TemplateId } from "@/lib/tools/invoice-brand";
import { cx, inputClass } from "../ui";

/** Reduce el logo a un PNG/WEBP pequeño en el propio navegador (también rasteriza SVG). */
export async function logoToDataUrl(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) throw new Error("Usa una imagen PNG, JPG, WEBP o SVG.");
  if (file.size > 8 * 1024 * 1024) throw new Error("La imagen pesa más de 8 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth || 600;
    const h0 = img.naturalHeight || 300;
    for (const maxW of [640, 480, 360]) {
      const scale = Math.min(1, maxW / w0, (maxW / 2) / h0);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w0 * scale));
      canvas.height = Math.max(1, Math.round(h0 * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Tu navegador no puede procesar la imagen.");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const [type, q] of [["image/png", undefined], ["image/webp", 0.92]] as const) {
        const data = canvas.toDataURL(type, q);
        if (data.startsWith(`data:${type}`) && data.length <= MAX_LOGO_CHARS) return data;
      }
    }
    throw new Error("El logo es demasiado detallado. Prueba con una versión más sencilla.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Thumb({ id, color }: { id: TemplateId; color: string }) {
  // Miniatura esquemática de cada plantilla
  return (
    <span aria-hidden="true" className="block h-20 w-full overflow-hidden rounded-md border border-slate-200 bg-white p-1.5">
      {id === "moderna" && (
        <>
          <span className="block h-4 rounded-sm" style={{ background: color }} />
          <span className="mt-1.5 flex gap-1"><span className="h-1.5 w-1/3 rounded bg-slate-200" /><span className="h-1.5 w-1/3 rounded bg-slate-200" /></span>
          <span className="mt-1.5 block h-2 rounded-sm" style={{ background: color + "22" }} />
          <span className="mt-1 block h-1 w-full rounded bg-slate-100" />
          <span className="ml-auto mt-1.5 block h-2 w-1/3 rounded-sm" style={{ background: color }} />
        </>
      )}
      {id === "clasica" && (
        <>
          <span className="flex justify-between"><span className="h-3 w-3 rounded-sm" style={{ background: color }} /><span className="h-2 w-1/3 rounded bg-slate-700" /></span>
          <span className="mt-1.5 block border-y border-slate-500 py-px" />
          <span className="mt-1.5 flex gap-1"><span className="h-1.5 w-1/3 rounded bg-slate-200" /><span className="h-1.5 w-1/3 rounded bg-slate-200" /></span>
          <span className="mt-1.5 block h-2 rounded-sm bg-slate-100" />
          <span className="ml-auto mt-1.5 block h-2 w-1/3 border border-slate-700" />
        </>
      )}
      {id === "elegante" && (
        <span className="flex h-full gap-1.5">
          <span className="w-1 rounded-full" style={{ background: color }} />
          <span className="flex-1">
            <span className="flex justify-between"><span className="h-2 w-1/4 rounded bg-slate-300" /><span className="h-1.5 w-1/3 rounded bg-slate-400" /></span>
            <span className="mt-2 flex gap-1"><span className="h-1.5 w-1/3 rounded bg-slate-200" /><span className="h-1.5 w-1/3 rounded bg-slate-200" /></span>
            <span className="mt-2 block h-px bg-slate-300" />
            <span className="mt-1 block h-px bg-slate-200" />
            <span className="ml-auto mt-2 block h-2.5 w-1/3 rounded-sm" style={{ background: color + "55" }} />
          </span>
        </span>
      )}
    </span>
  );
}

function Field({ label, children, hint, htmlFor, error, className }: { label: string; children: ReactNode; hint?: string; htmlFor: string; error?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function BrandFields({ brand, onChange, errors }: { brand: Brand; onChange: (b: Brand) => void; errors?: Record<string, string | undefined> }) {
  const set = <K extends keyof Brand>(k: K, v: Brand[K]) => onChange({ ...brand, [k]: v });
  const fileRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState("");
  const [busy, setBusy] = useState(false);
  const uid = useId();
  const ibanTyped = compactIban(brand.iban);
  const ibanWarn = ibanTyped.length >= 15 && !ibanValid(ibanTyped) ? "Este IBAN no parece correcto: revisa los números." : "";
  const custom = !ACCENTS.some((a) => a.hex === brand.color);
  const [open, setOpen] = useState(Boolean(brand.logo || brand.trade_name || brand.iban || brand.pay_url || brand.template !== "moderna"));
  useEffect(() => {
    if (errors && Object.keys(errors).some((k) => k.startsWith("issuer.") && ["trade_name", "phone", "website", "iban", "pay_url", "logo", "color", "footer"].includes(k.slice(7)))) {
      const id = requestAnimationFrame(() => setOpen(true));
      return () => cancelAnimationFrame(id);
    }
  }, [errors]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setLogoError("");
    setBusy(true);
    try {
      set("logo", await logoToDataUrl(file));
    } catch (e) {
      setLogoError(e instanceof Error ? e.message : "No se pudo leer la imagen.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      {(["trade_name", "phone", "website", "iban", "pay_url", "logo", "color", "template", "footer"] as const).map((k) => (
        <input key={k} type="hidden" name={`issuer.${k}`} value={brand[k]} />
      ))}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span>
          <span className="block font-semibold">Tu marca y diseño <span className="font-normal text-slate-500">(opcional)</span></span>
          <span className="block text-sm text-slate-500">Logo, color, plantilla y datos de pago. Se recuerdan para las próximas facturas.</span>
        </span>
        <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 transition-transform", open && "rotate-180")} aria-hidden="true">⌄</span>
      </button>

      <div id={`${uid}-panel`} hidden={!open} className="mt-5 space-y-5">
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Plantilla</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {TEMPLATES.map((t) => (
              <label key={t.id} className={cx("cursor-pointer rounded-xl border-2 p-2 transition-colors", brand.template === t.id ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300")}>
                <input type="radio" name={`${uid}-tpl`} value={t.id} checked={brand.template === t.id} onChange={() => set("template", t.id)} className="sr-only" />
                <Thumb id={t.id} color={brand.color} />
                <span className="mt-1.5 block text-sm font-semibold">{t.label}</span>
                <span className="block text-xs text-slate-500">{t.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Color de marca</legend>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.hex}
                type="button"
                onClick={() => set("color", a.hex)}
                aria-label={a.label}
                aria-pressed={brand.color === a.hex}
                title={a.label}
                className={cx("h-9 w-9 rounded-full ring-offset-2 transition", brand.color === a.hex ? "ring-2 ring-slate-900" : "hover:scale-110")}
                style={{ background: a.hex }}
              />
            ))}
            <label className={cx("relative flex h-9 cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-3 text-sm", custom && "ring-2 ring-slate-900 ring-offset-2")}>
              <span className="h-5 w-5 rounded-full border border-slate-200" style={{ background: brand.color }} aria-hidden="true" />
              Otro
              <input type="color" value={brand.color} onChange={(e) => set("color", e.target.value.toLowerCase())} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Elegir otro color" />
            </label>
          </div>
        </fieldset>

        <div>
          <p className="text-sm font-medium text-slate-700">Logo</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <div className="grid h-20 w-40 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2">
              {brand.logo ? <img src={brand.logo} alt="Tu logo" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-slate-400">Sin logo</span>}
            </div>
            <div className="flex flex-col gap-2">
              <label className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus-within:ring-4 focus-within:ring-brand-200">
                {busy ? "Procesando…" : brand.logo ? "Cambiar logo" : "Subir logo"}
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
              </label>
              {brand.logo && (
                <button type="button" onClick={() => set("logo", "")} className="text-sm text-red-700 hover:underline">
                  Quitar logo
                </button>
              )}
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP o SVG. Si no subes uno, se usarán tus iniciales.</p>
          {(logoError || errors?.["issuer.logo"]) && <p role="alert" className="mt-1 text-xs text-red-600">{logoError || errors?.["issuer.logo"]}</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nombre comercial" htmlFor={`${uid}-tn`} hint="Si es distinto de tu nombre fiscal." error={errors?.["issuer.trade_name"]}>
            <input id={`${uid}-tn`} className={cx(inputClass, "mt-1")} maxLength={80} value={brand.trade_name} onChange={(e) => set("trade_name", e.target.value)} placeholder="Estudio Lúa" />
          </Field>
          <Field label="Teléfono" htmlFor={`${uid}-ph`} error={errors?.["issuer.phone"]}>
            <input id={`${uid}-ph`} className={cx(inputClass, "mt-1")} maxLength={30} inputMode="tel" value={brand.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+34 600 000 000" />
          </Field>
          <Field label="Web" htmlFor={`${uid}-web`} error={errors?.["issuer.website"]}>
            <input id={`${uid}-web`} className={cx(inputClass, "mt-1")} maxLength={120} inputMode="url" value={brand.website} onChange={(e) => set("website", e.target.value)} placeholder="www.tunegocio.es" />
          </Field>
          <Field label="IBAN para cobrar" htmlFor={`${uid}-iban`} hint="Aparece en «Forma de pago»." error={errors?.["issuer.iban"] || ibanWarn}>
            <input id={`${uid}-iban`} className={cx(inputClass, "mt-1 font-mono")} maxLength={42} value={brand.iban} onChange={(e) => set("iban", e.target.value.toUpperCase())} placeholder="ES00 0000 0000 0000 0000 0000" autoComplete="off" />
          </Field>
          <Field
            label="Enlace de pago (opcional)"
            htmlFor={`${uid}-pay`}
            hint="Tu enlace de Stripe, PayPal.me, Revolut… Sale un botón «Pagar ahora» en la factura. El dinero va directo a tu cuenta."
            error={errors?.["issuer.pay_url"]}
            className="sm:col-span-2"
          >
            <input id={`${uid}-pay`} className={cx(inputClass, "mt-1")} maxLength={200} inputMode="url" value={brand.pay_url} onChange={(e) => set("pay_url", e.target.value.trim())} placeholder="https://paypal.me/tunombre" autoComplete="off" />
          </Field>
        </div>
        <Field label="Pie de página" htmlFor={`${uid}-ft`} hint="Por ejemplo: «Gracias por tu confianza» o datos registrales." error={errors?.["issuer.footer"]}>
          <input id={`${uid}-ft`} className={cx(inputClass, "mt-1")} maxLength={300} value={brand.footer} onChange={(e) => set("footer", e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

/** Muestra un documento a tamaño A4 reducido para que quepa en su contenedor. */
export function ScaledPreview({ children, width = 820 }: { children: ReactNode; width?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [height, setHeight] = useState(600);
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      const s = Math.min(1, o.clientWidth / width);
      setScale(s);
      setHeight(i.offsetHeight * s);
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={outer} className="relative w-full overflow-hidden" style={{ height }}>
      <div ref={inner} className="absolute left-0 top-0 origin-top-left" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
