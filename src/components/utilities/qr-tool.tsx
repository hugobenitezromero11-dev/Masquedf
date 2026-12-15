"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { contactPayload, emailPayload, normalizeUrl, whatsappPayload, wifiPayload, type WifiInput } from "@/lib/tools/qr";
import { cx, inputClass } from "../ui";
import { Panel, saveBlob, Segmented } from "./shared";

type Kind = "url" | "wifi" | "contacto" | "whatsapp" | "email" | "texto";
const KINDS = [
  { id: "url", label: "Enlace" },
  { id: "wifi", label: "Wifi" },
  { id: "contacto", label: "Contacto" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "email", label: "Email" },
  { id: "texto", label: "Texto" },
] as const;

function Text({ label, value, onChange, ...p }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.ComponentProps<"input">, "onChange" | "value">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputClass, "mt-1")} {...p} />
    </div>
  );
}

export function QrTool() {
  const [kind, setKind] = useState<Kind>("url");
  const [url, setUrl] = useState("masquedf.netlify.app");
  const [wifi, setWifi] = useState<WifiInput>({ ssid: "", password: "", security: "WPA", hidden: false });
  const [contact, setContact] = useState({ name: "", phone: "", email: "", company: "", website: "" });
  const [wa, setWa] = useState({ phone: "", text: "" });
  const [mail, setMail] = useState({ to: "", subject: "", body: "" });
  const [text, setText] = useState("");
  const [fg, setFg] = useState("#111827");
  const [bg, setBg] = useState("#ffffff");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  const payload = useMemo(() => {
    switch (kind) {
      case "url": return normalizeUrl(url);
      case "wifi": return wifi.ssid ? wifiPayload(wifi) : "";
      case "contacto": return contact.name ? contactPayload(contact) : "";
      case "whatsapp": return wa.phone.replace(/\D/g, "").length >= 8 ? whatsappPayload(wa.phone, wa.text) : "";
      case "email": return /\S+@\S+\.\S+/.test(mail.to) ? emailPayload(mail.to, mail.subject, mail.body) : "";
      case "texto": return text;
    }
  }, [kind, url, wifi, contact, wa, mail, text]);

  useEffect(() => {
    let alive = true;
    if (!payload) {
      const id = requestAnimationFrame(() => setSvg(""));
      return () => cancelAnimationFrame(id);
    }
    import("qrcode")
      .then((QR) => QR.toString(payload, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: fg, light: bg } }))
      .then((s) => {
        if (alive) {
          setSvg(s);
          setError("");
        }
      })
      .catch(() => alive && setError("Demasiado contenido para un código QR."));
    return () => {
      alive = false;
    };
  }, [payload, fg, bg]);

  async function downloadPng() {
    const QR = await import("qrcode");
    const canvas = document.createElement("canvas");
    await QR.toCanvas(canvas, payload, { errorCorrectionLevel: "M", margin: 2, width: 1200, color: { dark: fg, light: bg } });
    canvas.toBlob((blob) => blob && saveBlob(blob, "codigo-qr.png"), "image/png");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
      <Panel>
        <Segmented id="qr" label="Tipo de código QR" options={KINDS} value={kind} onChange={setKind} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {kind === "url" && <div className="sm:col-span-2"><Text label="Dirección web" value={url} onChange={setUrl} inputMode="url" placeholder="www.tunegocio.es" maxLength={1000} /></div>}
          {kind === "wifi" && (
            <>
              <Text label="Nombre de la red (SSID)" value={wifi.ssid} onChange={(v) => setWifi({ ...wifi, ssid: v })} maxLength={64} />
              <Text label="Contraseña" value={wifi.password} onChange={(v) => setWifi({ ...wifi, password: v })} maxLength={64} disabled={wifi.security === "nopass"} />
              <div>
                <label htmlFor="qr-sec" className="block text-sm font-medium text-slate-700">Seguridad</label>
                <select id="qr-sec" value={wifi.security} onChange={(e) => setWifi({ ...wifi, security: e.target.value as WifiInput["security"] })} className={cx(inputClass, "mt-1")}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Sin contraseña</option>
                </select>
              </div>
              <label className="mt-7 flex items-center gap-2 text-sm"><input type="checkbox" checked={wifi.hidden} onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })} className="accent-brand-600" /> Red oculta</label>
              <p className="text-xs text-slate-500 sm:col-span-2">Imprímelo para tu local o tu casa: tus invitados se conectan apuntando con la cámara.</p>
            </>
          )}
          {kind === "contacto" && (
            <>
              <Text label="Nombre" value={contact.name} onChange={(v) => setContact({ ...contact, name: v })} maxLength={100} />
              <Text label="Teléfono" value={contact.phone} onChange={(v) => setContact({ ...contact, phone: v })} inputMode="tel" maxLength={30} />
              <Text label="Email" value={contact.email} onChange={(v) => setContact({ ...contact, email: v })} type="email" maxLength={120} />
              <Text label="Empresa" value={contact.company} onChange={(v) => setContact({ ...contact, company: v })} maxLength={100} />
              <div className="sm:col-span-2"><Text label="Web" value={contact.website} onChange={(v) => setContact({ ...contact, website: v })} maxLength={200} /></div>
            </>
          )}
          {kind === "whatsapp" && (
            <>
              <Text label="Teléfono (con prefijo)" value={wa.phone} onChange={(v) => setWa({ ...wa, phone: v })} placeholder="+34 600 000 000" inputMode="tel" maxLength={30} />
              <Text label="Mensaje inicial (opcional)" value={wa.text} onChange={(v) => setWa({ ...wa, text: v })} maxLength={300} />
            </>
          )}
          {kind === "email" && (
            <>
              <Text label="Para" value={mail.to} onChange={(v) => setMail({ ...mail, to: v })} type="email" maxLength={120} />
              <Text label="Asunto" value={mail.subject} onChange={(v) => setMail({ ...mail, subject: v })} maxLength={150} />
              <div className="sm:col-span-2"><Text label="Mensaje" value={mail.body} onChange={(v) => setMail({ ...mail, body: v })} maxLength={500} /></div>
            </>
          )}
          {kind === "texto" && (
            <div className="sm:col-span-2">
              <label htmlFor="qr-text" className="block text-sm font-medium text-slate-700">Texto</label>
              <textarea id="qr-text" rows={4} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)} className={cx(inputClass, "mt-1")} />
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">Color <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-slate-200" /></label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">Fondo <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-slate-200" /></label>
        </div>
      </Panel>

      <Panel className="flex flex-col items-center lg:w-80">
        <motion.div
          key={payload}
          initial={{ scale: 0.92, opacity: 0.4, rotate: -2 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="grid aspect-square w-64 place-items-center overflow-hidden rounded-2xl ring-1 ring-slate-200"
          style={{ background: bg }}
        >
          {svg ? (
            <div role="img" aria-label="Código QR generado" className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <p className="px-6 text-center text-sm text-slate-400">Rellena los datos y tu código aparecerá aquí</p>
          )}
        </motion.div>
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-4 flex w-full gap-2">
          <button type="button" disabled={!svg} onClick={downloadPng} className="flex-1 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-40">Descargar PNG</button>
          <button type="button" disabled={!svg} onClick={() => saveBlob(new Blob([svg], { type: "image/svg+xml" }), "codigo-qr.svg")} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-40">SVG</button>
        </div>
        <p className="mt-2 text-center text-xs text-slate-500">SVG para imprimir en grande sin perder calidad.</p>
      </Panel>
    </div>
  );
}
