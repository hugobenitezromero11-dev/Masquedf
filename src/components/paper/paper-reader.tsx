"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PAPER_EXAMPLES, PAPER_FREE_USES, PAPER_MAX_BYTES, type PaperExample, type PaperResult } from "@/lib/ia/paper-shared";

const TrialDialog = dynamic(() => import("./trial-dialog").then((m) => m.TrialDialog), { ssr: false });

type Doc = { example: PaperExample } | { photo: string } | { pdf: string };
type Phase = "idle" | "scan" | "done";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Reduce la foto en el móvil antes de enviarla (menos datos, y se quitan ubicación y otros metadatos). */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.86));
  if (!blob) throw new Error("sin imagen");
  return blob;
}

/**
 * Lector de papeles. En la portada: 3 usos gratis y, al gastarlos, la prueba.
 * En el panel (`free={false}`): sin contador, dentro de los usos de IA de la suscripción.
 */
export function PaperReader({ free = true, initialLeft = PAPER_FREE_USES, canTrial = true, priceLabel = "" }: { free?: boolean; initialLeft?: number; canTrial?: boolean; priceLabel?: string }) {
  const [left, setLeft] = useState(initialLeft);
  const [phase, setPhase] = useState<Phase>("idle");
  const [doc, setDoc] = useState<Doc>({ example: PAPER_EXAMPLES[0] });
  const [turn, setTurn] = useState(0);
  const [result, setResult] = useState<PaperResult | null>(null);
  const [error, setError] = useState("");
  const [limit, setLimit] = useState(false);
  const [copied, setCopied] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const spent = free && left <= 0;

  const photo = "photo" in doc ? doc.photo : null;
  useEffect(() => (photo ? () => URL.revokeObjectURL(photo) : undefined), [photo]);

  function start(d: Doc) {
    setError("");
    setResult(null);
    setCopied(false);
    setDoc(d);
    setTurn((n) => n + 1);
    setPhase("scan");
    box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function finish(r: PaperResult) {
    setResult(r);
    setPhase("done");
  }
  function fail(m: string) {
    setPhase("idle");
    setError(m);
  }
  function reset() {
    setPhase("idle");
    setResult(null);
    if (spent) setLimit(true);
  }

  async function onExample(e: PaperExample) {
    start({ example: e });
    await wait(2600);
    finish(e.result);
  }

  async function onFile(f: File) {
    const pdf = f.type === "application/pdf";
    let blob: Blob = f;
    if (!pdf) {
      try {
        blob = await shrink(f);
      } catch {
        return fail("No se puede abrir esa imagen. Prueba con una foto en JPG o PNG.");
      }
    }
    if (blob.size > PAPER_MAX_BYTES) return fail("El archivo es demasiado grande (máximo 5 MB).");
    start(pdf ? { pdf: f.name } : { photo: URL.createObjectURL(blob) });
    try {
      const body = new FormData();
      body.append("archivo", blob, pdf ? "documento.pdf" : "foto.jpg");
      const [res] = await Promise.all([fetch("/api/papel", { method: "POST", body }), wait(2600)]);
      const data = (await res.json().catch(() => ({}))) as { papel?: PaperResult; quedan?: number | null; error?: string; limite?: boolean };
      if (data.limite) {
        setLeft(0);
        setPhase("idle");
        setLimit(true);
        return;
      }
      if (!res.ok || !data.papel) return fail(data.error ?? "Algo ha fallado al leerlo. Prueba otra vez.");
      if (typeof data.quedan === "number") setLeft(data.quedan);
      finish(data.papel);
    } catch {
      fail("No hay conexión. Comprueba internet y prueba otra vez.");
    }
  }

  return (
    <div ref={box} className="card3d grid scroll-mt-24 overflow-hidden rounded-[2rem] text-left lg:grid-cols-[1fr_1.05fr]">
      {/* Escenario: el papel en 3D y la luz que lo recorre */}
      <div aria-hidden="true" className="paper-stage studio" data-phase={phase}>
        {free && (
          <div className="absolute left-5 top-5 z-10 flex gap-2">
            {Array.from({ length: PAPER_FREE_USES }, (_, i) => (
              <span key={i} className="coin3d" data-off={i >= left || undefined}>
                €
              </span>
            ))}
          </div>
        )}
        <div key={turn} className={`paper3d ${turn ? "paper3d-in" : ""}`}>
          <div className="paper3d-sheet">
            {"photo" in doc ? (
              // La foto solo se muestra aquí, desde la memoria del navegador.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={doc.photo} alt="" className="h-full w-full object-contain" />
            ) : "pdf" in doc ? (
              <div className="grid h-full place-items-center p-6 text-center font-bold [overflow-wrap:anywhere]">{doc.pdf}</div>
            ) : (
              <Sheet e={doc.example} />
            )}
            <span className="paper3d-beam" />
          </div>
        </div>
        {"example" in doc && <span className="absolute bottom-3 right-4 text-[13px] text-brand-100">Documento de ejemplo</span>}
      </div>

      <div className="flex min-h-[27rem] flex-col justify-center p-6 sm:p-9" aria-live="polite">
        {phase === "scan" ? (
          <div>
            <p className="font-display text-2xl font-bold">Leyendo el papel…</p>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-brand-100">
              <span className="paper-progress block h-full rounded-full bg-sun" />
            </div>
          </div>
        ) : result ? (
          <div className="tool-card-in">
            <p className="text-sm font-bold text-brand-600">
              {result.tipo}
              {"example" in doc && " · Ejemplo inventado"}
            </p>
            <h3 className="mt-1 font-display text-[1.7rem] font-bold leading-tight">{result.titulo}</h3>
            <p className="mt-2 text-slate-600">{result.que_es}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-sun p-4 text-[#2a1600]">
                <dt className="text-[13px] font-semibold">{result.importe_label}</dt>
                <dd className="mt-0.5 text-lg font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-xl">{result.importe}</dd>
              </div>
              <div className="rounded-2xl bg-brand-100 p-4">
                <dt className="text-[13px] font-semibold">{result.fecha_label}</dt>
                <dd className="mt-0.5 text-lg font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-xl">{result.fecha}</dd>
              </div>
            </dl>
            <ol className="mt-5 list-decimal space-y-1.5 pl-5 marker:font-extrabold marker:text-brand-600">
              {result.pasos.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ol>
            {result.carta && (
              <details className="mt-5 rounded-2xl bg-brand-50 px-4 py-3">
                <summary className="flex min-h-8 cursor-pointer items-center font-bold text-brand-700">Ver la respuesta ya escrita</summary>
                <p className="mt-2 whitespace-pre-wrap text-[15px] text-slate-700">{result.carta}</p>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(result.carta).then(() => setCopied(true), () => {})}
                  className="btn3d my-3 min-h-11 rounded-xl px-5 text-sm font-bold"
                >
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </details>
            )}
            <p className="mt-4 text-[13px] text-slate-500">Comprueba los importes y las fechas en el original. Esto orienta, no sustituye a un profesional.</p>
            <button type="button" onClick={reset} className="cta3d mt-4 w-full">
              {spent ? "Seguir con la prueba gratis" : "Leer otro papel"}
            </button>
          </div>
        ) : (
          <div>
            <h3 className="font-display text-2xl font-bold">Facturas, seguros, multas, contratos, cartas de Hacienda</h3>
            <p className="mt-3 text-lg text-slate-600">Te explicamos qué es, cuánto te juegas y hasta cuándo, y te dejamos la respuesta escrita.</p>
            <button type="button" data-track="Foto a mi papel" onClick={() => (spent ? setLimit(true) : file.current?.click())} className="cta3d mt-6 w-full sm:w-auto">
              {spent ? "Seguir con la prueba gratis" : "Hacer foto a mi papel"}
            </button>
            <input
              ref={file}
              type="file"
              accept="image/*,application/pdf"
              aria-label="Foto o PDF del documento"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void onFile(f);
              }}
            />
            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">
                {error}
              </p>
            )}
            {free && <p className="mt-5 font-bold">{left <= 0 ? "Has usado tus 3 papeles gratis" : left === 1 ? "Te queda 1 papel gratis" : `Te quedan ${left} papeles gratis`}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="basis-full text-sm font-semibold text-slate-600">O mira un ejemplo, sin gastar usos:</span>
              {PAPER_EXAMPLES.map((e) => (
                <button key={e.id} type="button" onClick={() => void onExample(e)} className="min-h-11 rounded-xl bg-brand-100 px-4 text-sm font-bold text-brand-800 shadow-[0_3px_0_#c4adff] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">
                  {e.button}
                </button>
              ))}
            </div>
            <p className="mt-5 text-[13px] text-slate-500">{free ? "Sin cuenta ni tarjeta. " : ""}Una IA (Claude, de Anthropic) lee la foto para responderte. Masquedf no la guarda.</p>
          </div>
        )}
      </div>
      {limit && canTrial && <TrialDialog priceLabel={priceLabel} onClose={() => setLimit(false)} />}
    </div>
  );
}

function Sheet({ e }: { e: PaperExample }) {
  return (
    <div className="flex h-full flex-col px-[8%] pb-[7%] pt-[9%]" style={{ borderTop: `6px solid ${e.color}` }}>
      <p className="flex items-center gap-2 text-[13px] font-extrabold">
        <span className="grid h-6 w-6 place-items-center rounded-md text-white" style={{ background: e.color }}>
          {e.org[0]}
        </span>
        {e.org}
      </p>
      <p className="mt-[9%] text-[15px] font-extrabold leading-tight">{e.title}</p>
      <ul className="mt-[5%] text-[11.5px]">
        {e.rows.map((r) => (
          <li key={r.k} className="relative flex justify-between gap-2 border-b border-slate-200 py-[7px]">
            {r.mark && <span className="paper3d-mark" />}
            <span className="relative">{r.k}</span>
            <span className={`relative text-right ${r.mark ? "font-extrabold" : ""}`}>{r.v}</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto flex items-center justify-between rounded-lg px-3 py-2 text-white" style={{ background: e.color } as CSSProperties}>
        <span className="text-[11px] font-bold">Total</span>
        <span className="text-lg font-extrabold">{e.total}</span>
      </p>
    </div>
  );
}
