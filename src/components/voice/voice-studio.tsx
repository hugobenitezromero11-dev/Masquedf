"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { addDictation, DICTATION_LANGS, textStats } from "@/lib/tools/dictation";
import { saveNote } from "@/app/(private)/panel/notas/actions";
import { initialActionResult } from "@/lib/action-result";

/* Tipos mínimos de la Web Speech API (no todos los navegadores la tienen). */
type RecResult = { isFinal: boolean; 0: { transcript: string } };
type RecEvent = { resultIndex: number; results: ArrayLike<RecResult> };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecCtor = new () => Rec;

const DRAFT_KEY = "masquedf:dictado";

const ERRORS: Record<string, string> = {
  "not-allowed": "No hay permiso para usar el micrófono. Actívalo en el candado de la barra de direcciones.",
  "service-not-allowed": "Tu navegador no permite el dictado en esta página.",
  "audio-capture": "No encontramos ningún micrófono.",
  network: "El dictado necesita conexión a internet.",
  "language-not-supported": "Tu navegador no admite ese idioma para dictar.",
};

function getRecognition(): RecCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function VoiceStudio() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [lang, setLang] = useState("es-ES");
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(24).fill(0));
  const [toast, setToast] = useState<string | null>(null);

  const rec = useRef<Rec | null>(null);
  const wantListening = useRef(false);
  const textRef = useRef("");
  const audio = useRef<{ ctx: AudioContext; stream: MediaStream; raf: number } | null>(null);

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  // Comprobación de soporte y borrador guardado (solo en el navegador).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSupported(!!getRecognition());
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setText(saved);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (text) localStorage.setItem(DRAFT_KEY, text);
      else localStorage.removeItem(DRAFT_KEY);
    }, 400);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    if (!listening) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [listening]);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  const stopMeter = useCallback(() => {
    if (!audio.current) return;
    cancelAnimationFrame(audio.current.raf);
    audio.current.stream.getTracks().forEach((t) => t.stop());
    audio.current.ctx.close().catch(() => {});
    audio.current = null;
    setLevels(Array(24).fill(0));
  }, []);

  async function startMeter() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        setLevels(Array.from({ length: 24 }, (_, i) => (data[i + 2] ?? 0) / 255));
        if (audio.current) audio.current.raf = requestAnimationFrame(tick);
      };
      audio.current = { ctx, stream, raf: requestAnimationFrame(tick) };
    } catch {
      /* El medidor es decorativo: si falla, el dictado sigue. */
    }
  }

  function start() {
    const Ctor = getRecognition();
    if (!Ctor) return;
    setError(null);
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const next = addDictation(textRef.current, res[0].transcript, lang);
          textRef.current = next;
          setText(next);
        } else live += res[0].transcript;
      }
      setInterim(live);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(ERRORS[e.error] ?? "El dictado se ha detenido por un error. Vuelve a intentarlo.");
      wantListening.current = false;
    };
    // Chrome corta tras un silencio: si el usuario sigue dictando, reanudamos.
    r.onend = () => {
      setInterim("");
      if (wantListening.current) {
        try {
          r.start();
          return;
        } catch {
          /* sigue abajo */
        }
      }
      setListening(false);
      stopMeter();
    };
    rec.current = r;
    wantListening.current = true;
    try {
      r.start();
      setListening(true);
      setSeconds(0);
      startMeter();
    } catch {
      setError("No se ha podido empezar a dictar.");
    }
  }

  function stop() {
    wantListening.current = false;
    rec.current?.stop();
    setListening(false);
    stopMeter();
  }

  useEffect(() => () => {
    wantListening.current = false;
    rec.current?.abort();
    stopMeter();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, [stopMeter]);

  async function download(kind: "txt" | "docx" | "pdf") {
    if (!text.trim()) return;
    const { textToBlocks } = await import("@/lib/convert/blocks");
    const { download: dl } = await import("@/lib/convert/engine");
    const stamp = new Date().toISOString().slice(0, 10);
    const name = `dictado-${stamp}.${kind}`;
    if (kind === "txt") dl({ name, bytes: new TextEncoder().encode(text), mime: "text/plain" });
    else if (kind === "docx") {
      const { blocksToDocx } = await import("@/lib/convert/docx-writer");
      dl({ name, bytes: await blocksToDocx(textToBlocks(text), "Dictado"), mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    } else {
      const { blocksToPdf } = await import("@/lib/convert/pdf-writer");
      dl({ name, bytes: await blocksToPdf(textToBlocks(text), { title: "Dictado" }), mime: "application/pdf" });
    }
  }

  async function asNote() {
    if (!text.trim()) return;
    const fd = new FormData();
    const firstLine = text.trim().split("\n")[0].slice(0, 80);
    fd.set("id", "");
    fd.set("title", firstLine.length > 60 ? `${firstLine.slice(0, 57)}…` : firstLine);
    fd.set("body", text.slice(0, 20000));
    fd.set("tags", "dictado");
    const r = await saveNote(initialActionResult, fd);
    flash(r?.ok ? "Guardado en Notas ✓" : (r?.error ?? "No se ha podido guardar."));
  }

  const stats = textStats(text);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        {/* Estudio de dictado */}
        <section className="relative overflow-hidden rounded-3xl bg-brand-950 p-6 text-white sm:p-8" aria-labelledby="dictar">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="animate-aurora absolute -left-20 -top-20 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-[90px]" />
            <div className="animate-aurora absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-brand-500/40 blur-[90px] [animation-delay:-7s]" />
          </div>
          <div className="relative flex flex-col items-center gap-5 text-center">
            <h2 id="dictar" className="sr-only">Dictar</h2>
            <div className="relative grid place-items-center">
              <AnimatePresence>
                {listening &&
                  [0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      aria-hidden="true"
                      className="absolute h-28 w-28 rounded-full border-2 border-fuchsia-300/60"
                      initial={{ scale: 1, opacity: 0.6 }}
                      animate={{ scale: 2.1, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
                    />
                  ))}
              </AnimatePresence>
              <motion.button
                type="button"
                onClick={listening ? stop : start}
                disabled={!supported}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                aria-pressed={listening}
                aria-label={listening ? "Parar de dictar" : "Empezar a dictar"}
                className={`relative grid h-28 w-28 place-items-center rounded-full shadow-2xl transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  listening ? "bg-gradient-to-br from-rose-500 to-fuchsia-600 shadow-fuchsia-600/50" : "bg-gradient-to-br from-white to-brand-100 text-brand-700 shadow-brand-900/50"
                }`}
              >
                {listening ? (
                  <span className="h-8 w-8 rounded-lg bg-white" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 24 24" className="h-11 w-11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <rect x="9" y="3" width="6" height="11" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                  </svg>
                )}
              </motion.button>
            </div>

            <div className="flex h-10 items-end gap-1" aria-hidden="true">
              {levels.map((l, i) => (
                <motion.span
                  key={i}
                  className="w-1.5 rounded-full bg-gradient-to-t from-fuchsia-400 to-sky-300"
                  animate={{ height: listening ? 4 + l * 36 : 4 }}
                  transition={{ duration: 0.08 }}
                />
              ))}
            </div>

            <p className="font-display text-xl font-bold" aria-live="polite">
              {supported === false
                ? "Tu navegador no permite dictar"
                : listening
                  ? `Te escucho… ${mm}:${ss}`
                  : "Pulsa el micrófono y habla"}
            </p>
            <p className="max-w-md text-sm text-brand-100/80">
              {supported === false
                ? "Abre Masquedf en Chrome, Edge o Safari para dictar. Mientras tanto, puedes escribir o pegar texto y escucharlo."
                : "Di «punto», «coma», «nuevo párrafo» o «abrir interrogación» y se escriben solos."}
            </p>

            <label className="flex items-center gap-2 text-sm">
              <span className="text-brand-100/80">Idioma</span>
              <select
                value={lang}
                disabled={listening}
                onChange={(e) => setLang(e.target.value)}
                className="rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-white backdrop-blur [&>option]:text-slate-900"
              >
                {DICTATION_LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <AnimatePresence>
          {error && (
            <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Texto */}
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="texto-dictado">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="texto-dictado" className="font-display text-lg font-bold text-slate-900">
              Tu texto
            </h2>
            <p className="text-xs text-slate-500">
              {stats.words} palabras · {stats.chars} caracteres · se guarda solo en este dispositivo
            </p>
          </div>
          <label htmlFor="dictado-texto" className="sr-only">
            Texto dictado (puedes editarlo)
          </label>
          <textarea
            id="dictado-texto"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder="Aquí aparecerá lo que dictes. También puedes escribir o pegar texto."
            className="block w-full resize-y rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-base leading-relaxed outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
          />
          <AnimatePresence>
            {interim && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-2 rounded-xl bg-brand-50 px-3 py-2 text-sm italic text-brand-700">
                {interim}…
              </motion.p>
            )}
          </AnimatePresence>
          <div className="mt-4 flex flex-wrap gap-2">
            <ToolButton
              disabled={!text}
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                flash("Copiado ✓");
              }}
            >
              Copiar
            </ToolButton>
            <ToolButton disabled={!text.trim()} onClick={asNote} primary>
              Guardar en Notas
            </ToolButton>
            <ToolButton disabled={!text.trim()} onClick={() => download("docx")}>Word</ToolButton>
            <ToolButton disabled={!text.trim()} onClick={() => download("pdf")}>PDF</ToolButton>
            <ToolButton disabled={!text.trim()} onClick={() => download("txt")}>TXT</ToolButton>
            <ToolButton
              disabled={!text}
              danger
              onClick={() => {
                if (confirm("¿Borrar todo el texto?")) setText("");
              }}
            >
              Borrar
            </ToolButton>
          </div>
          <AnimatePresence>
            {toast && (
              <motion.p role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sm font-semibold text-emerald-700">
                {toast}
              </motion.p>
            )}
          </AnimatePresence>
        </section>

        <ReadAloud text={text} lang={lang} />
      </div>

      <aside className="space-y-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-slate-900">Órdenes de voz</h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {[
              ["punto", "."],
              ["coma", ","],
              ["dos puntos", ":"],
              ["punto y coma", ";"],
              ["nuevo párrafo", "¶"],
              ["nueva línea", "↵"],
              ["abrir / cerrar interrogación", "¿ ?"],
              ["abrir / cerrar exclamación", "¡ !"],
              ["abrir / cerrar paréntesis", "( )"],
              ["abrir / cerrar comillas", "« »"],
              ["puntos suspensivos", "…"],
            ].map(([say, sign]) => (
              <li key={say} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-slate-50">
                <span className="text-slate-700">«{say}»</span>
                <kbd className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">{sign}</kbd>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Las órdenes funcionan al dictar en español.</p>
        </div>
        <div className="rounded-3xl bg-slate-100 p-5 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-700">Privacidad</p>
          <p className="mt-1">
            El reconocimiento de voz lo hace tu navegador (Google en Chrome, Apple en Safari, Microsoft en Edge). Masquedf no graba ni guarda tu audio; solo se guarda el texto si pulsas «Guardar en Notas».
          </p>
        </div>
      </aside>
    </div>
  );
}

function ToolButton({ children, onClick, disabled, primary, danger }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean; danger?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.95 }}
      className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary ? "bg-brand-600 text-white hover:bg-brand-700" : danger ? "text-red-600 hover:bg-red-50" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
      }`}
    >
      {children}
    </motion.button>
  );
}

/* ---------- Leer en voz alta ---------- */

function ReadAloud({ text, lang }: { text: string; lang: string }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [state, setState] = useState<"idle" | "speaking" | "paused">("idle");
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (typeof speechSynthesis === "undefined") {
      const id = requestAnimationFrame(() => setAvailable(false));
      return () => cancelAnimationFrame(id);
    }
    const load = () => setVoices(speechSynthesis.getVoices());
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    return () => speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  const prefix = lang.slice(0, 2);
  const list = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const shown = list.length ? list : voices;

  function play() {
    if (!text.trim()) return;
    if (state === "paused") {
      speechSynthesis.resume();
      setState("speaking");
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    const v = voices.find((x) => x.voiceURI === voice);
    if (v) u.voice = v;
    u.onend = () => setState("idle");
    u.onerror = () => setState("idle");
    speechSynthesis.speak(u);
    setState("speaking");
  }

  if (!available) return null;
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="leer">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="leer" className="font-display text-lg font-bold text-slate-900">
          Escuchar el texto
        </h2>
        <div className="flex items-end gap-0.5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-1 rounded-full bg-brand-500"
              animate={{ height: state === "speaking" ? [4, 14, 6, 12, 4] : 4 }}
              transition={{ duration: 0.9, repeat: state === "speaking" ? Infinity : 0, delay: i * 0.12 }}
            />
          ))}
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Voz</span>
            <select value={voice} onChange={(e) => setVoice(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2">
              <option value="">Automática</option>
              {shown.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Velocidad: {rate.toFixed(1).replace(".", ",")}×</span>
            <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-3 block w-full accent-brand-600" />
          </label>
        </div>
        <div className="flex gap-2">
          <ToolButton onClick={play} disabled={!text.trim()} primary>
            {state === "speaking" ? "Leyendo…" : state === "paused" ? "Seguir" : "▶ Escuchar"}
          </ToolButton>
          {state === "speaking" && (
            <ToolButton
              onClick={() => {
                speechSynthesis.pause();
                setState("paused");
              }}
            >
              Pausa
            </ToolButton>
          )}
          {state !== "idle" && (
            <ToolButton
              onClick={() => {
                speechSynthesis.cancel();
                setState("idle");
              }}
            >
              Parar
            </ToolButton>
          )}
        </div>
      </div>
    </section>
  );
}
