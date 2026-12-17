"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { initialActionResult } from "@/lib/action-result";
import { DATA_PRESETS, extractListItems, LIMITE_DIA, MAX_CHARS, PRESETS, type ChatMessage } from "@/lib/ia/shared";
import { addAnswerAsTasks, saveAnswerAsNote } from "@/app/(private)/panel/asistente/actions";
import { cx } from "@/components/ui";
import { Markdown } from "./markdown";

const STORE_KEY = "masquedf:asistente";
const DATA_KEY = "masquedf:asistente-datos";

type Msg = ChatMessage & { id: string; error?: boolean };
const uid = () => Math.random().toString(36).slice(2, 10);

type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> ; resultIndex: number }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
type RecCtor = new () => Rec;

export function AssistantChat({ initialLeft }: { initialLeft: number }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(initialLeft);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [listening, setListening] = useState(false);
  const [canDictate, setCanDictate] = useState(false);
  // «Con mis datos»: activado por defecto; la elección se recuerda en este dispositivo.
  const [useData, setUseData] = useState(true);
  const recRef = useRef<Rec | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const loadedRef = useRef(false);

  // La conversación se guarda solo en este dispositivo.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]");
        if (Array.isArray(saved)) setMessages(saved.slice(-40));
      } catch {}
      const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
      setCanDictate(Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition));
      setUseData(localStorage.getItem(DATA_KEY) !== "0");
      loadedRef.current = true;
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (loadedRef.current && !busy) localStorage.setItem(STORE_KEY, JSON.stringify(messages.filter((m) => !m.error).slice(-40)));
  }, [messages, busy]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  function autosize() {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 240)}px`;
  }
  useEffect(autosize, [input]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    if (content.length > MAX_CHARS) {
      setToast({ ok: false, text: `Máximo ${MAX_CHARS} caracteres por mensaje.` });
      return;
    }
    recRef.current?.stop();
    const user: Msg = { id: uid(), role: "user", content };
    const answer: Msg = { id: uid(), role: "assistant", content: "" };
    const history = [...messages.filter((m) => !m.error && m.content), user];
    setMessages([...history, answer]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ datos: useData, messages: history.map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "No se ha podido enviar. Inténtalo de nuevo.");
      }
      const hoy = Number(res.headers.get("X-IA-Hoy"));
      if (Number.isFinite(hoy)) setLeft(hoy);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((ms) => ms.map((m) => (m.id === answer.id ? { ...m, content: acc } : m)));
      }
      if (!acc.trim()) throw new Error("No ha llegado respuesta. Inténtalo de nuevo.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error";
      setMessages((ms) => ms.map((m) => (m.id === answer.id ? { ...m, content: msg, error: true } : m)));
    } finally {
      setBusy(false);
      taRef.current?.focus();
    }
  }

  function applyPreset(text: string) {
    setInput(text);
    taRef.current?.focus();
    requestAnimationFrame(() => {
      const ta = taRef.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(text.length, text.length);
    });
  }

  function toggleDictation() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "es-ES";
    rec.interimResults = false;
    rec.continuous = true;
    const base = input ? `${input.trimEnd()} ` : "";
    let said = "";
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) said += `${e.results[i][0].transcript} `;
      setInput(base + said.trimStart());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function act(kind: "note" | "tasks", text: string) {
    const fd = new FormData();
    fd.set("text", text);
    const res = await (kind === "note" ? saveAnswerAsNote : addAnswerAsTasks)(initialActionResult, fd);
    setToast({ ok: res.ok, text: res.ok ? res.message ?? "Hecho." : res.error ?? "No se ha podido guardar." });
  }

  function newChat() {
    if (busy) return;
    setMessages([]);
    localStorage.removeItem(STORE_KEY);
    taRef.current?.focus();
  }

  const empty = messages.length === 0;

  return (
    <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={useData}
          onClick={() => {
            localStorage.setItem(DATA_KEY, useData ? "0" : "1");
            setUseData(!useData);
          }}
          title="El asistente usa un resumen de tus facturas y gastos para responder con tus números"
          className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition", useData ? "bg-brand-50 text-brand-800 ring-brand-200" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50")}
        >
          <span aria-hidden="true" className={cx("relative h-4 w-7 rounded-full transition", useData ? "bg-brand-600" : "bg-slate-300")}>
            <span className={cx("absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all", useData ? "left-3.5" : "left-0.5")} />
          </span>
          📊 Con mis datos
        </button>
        <p className="text-sm text-slate-600" aria-live="polite">
          <span className={cx("font-semibold", left <= 5 ? "text-amber-700" : "text-brand-700")}>{left}</span> de {LIMITE_DIA} mensajes disponibles hoy
        </p>
        </div>
        {!empty && (
          <button type="button" onClick={newChat} disabled={busy} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50">
            ＋ Nueva conversación
          </button>
        )}
      </div>

      <div className="min-h-[340px] flex-1 space-y-5 px-4 py-5 sm:px-5" aria-live="polite" aria-busy={busy}>
        {empty ? (
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-xl text-white shadow-lg shadow-brand-500/30">✨</span>
              <div>
                <p className="font-display text-lg font-bold text-slate-900">¿En qué te ayudo hoy?</p>
                <p className="text-sm text-slate-600">Escribe lo que necesites o empieza con un atajo.</p>
              </div>
            </div>
            {useData && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Pregunta por tus números</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {DATA_PRESETS.map((p) => (
                    <li key={p.label}>
                      <button
                        type="button"
                        onClick={() => send(p.text)}
                        disabled={busy || left <= 0}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/60 px-3 py-1.5 text-sm font-medium text-brand-900 transition hover:bg-white hover:shadow-sm disabled:opacity-50"
                      >
                        <span aria-hidden="true">{p.emoji}</span>
                        {p.label}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-slate-500">Responde con tus facturas y gastos de Masquedf. La información fiscal es orientativa: confírmala con tu gestoría.</p>
              </div>
            )}
            <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {PRESETS.map((p, i) => (
                <motion.li key={p.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                  <button
                    type="button"
                    onClick={() => applyPreset(p.text)}
                    className="flex h-full w-full items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white hover:shadow-sm"
                  >
                    <span aria-hidden="true" className="text-lg">{p.emoji}</span>
                    {p.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                {m.role === "user" ? (
                  <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-[15px] text-white shadow-sm">{m.content}</div>
                ) : (
                  <div className="w-full max-w-[92%]">
                    <div className={cx("break-words rounded-2xl rounded-bl-md px-4 py-3 text-[15px] text-slate-700", m.error ? "bg-red-50 text-red-800 ring-1 ring-red-200" : "bg-slate-50 ring-1 ring-slate-200/70")}>
                      {m.content ? <Markdown text={m.content} /> : <Typing />}
                    </div>
                    {!m.error && m.content && !(busy && m.id === messages[messages.length - 1]?.id) && <Actions text={m.content} onAct={act} onToast={setToast} />}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-0 rounded-b-3xl border-t border-slate-100 bg-white/95 p-3 backdrop-blur sm:p-4"
      >
        <label htmlFor="ia-input" className="sr-only">Escribe tu mensaje</label>
        <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
          <textarea
            id="ia-input"
            ref={taRef}
            rows={1}
            value={input}
            maxLength={MAX_CHARS}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={listening ? "Te escucho…" : "Pregúntame lo que quieras…"}
            className="max-h-60 min-h-[44px] flex-1 resize-none border-0 bg-transparent px-2 py-2.5 text-[15px] shadow-none outline-none focus:ring-0 focus-visible:outline-none"
          />
          {canDictate && (
            <button
              type="button"
              onClick={toggleDictation}
              aria-pressed={listening}
              aria-label={listening ? "Parar el dictado" : "Dictar con la voz"}
              className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-xl transition", listening ? "animate-pulse bg-red-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" /></svg>
            </button>
          )}
          <button
            type="submit"
            disabled={busy || !input.trim() || left <= 0}
            aria-label="Enviar"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white shadow-md shadow-brand-500/30 transition hover:scale-105 disabled:scale-100 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" /></svg>
          </button>
        </div>
        <p className="mt-2 px-1 text-xs text-slate-500">
          La IA puede equivocarse: revisa lo importante. Tus conversaciones se guardan solo en este dispositivo.
          {useData && " Con «Con mis datos», las cifras de impuestos son orientativas."}
        </p>
      </form>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={cx("fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl", toast.ok ? "bg-slate-900 text-white" : "bg-red-600 text-white")}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Typing() {
  return (
    <span className="flex gap-1 py-1.5" aria-label="Escribiendo">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="h-2 w-2 rounded-full bg-brand-400" animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </span>
  );
}

function Actions({ text, onAct, onToast }: { text: string; onAct: (k: "note" | "tasks", t: string) => Promise<void>; onToast: (t: { ok: boolean; text: string }) => void }) {
  const [pending, setPending] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const tasks = extractListItems(text).length;
  const run = async (k: "note" | "tasks") => {
    setPending(k);
    await onAct(k, text);
    setPending(null);
  };
  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text.replace(/\*\*|`|#/g, "").replace(/^\s*[-*•]\s+/gm, ""));
    u.lang = "es-ES";
    u.onend = () => setSpeaking(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    setSpeaking(true);
  };
  const btn = "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50";
  return (
    <div className="mt-1 flex flex-wrap gap-0.5">
      <button
        type="button"
        className={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(text.replace(/\*\*/g, ""));
          onToast({ ok: true, text: "Copiado." });
        }}
      >
        📋 Copiar
      </button>
      <button type="button" className={btn} disabled={pending !== null} onClick={() => run("note")}>
        🗒️ {pending === "note" ? "Guardando…" : "Guardar en notas"}
      </button>
      {tasks > 0 && (
        <button type="button" className={btn} disabled={pending !== null} onClick={() => run("tasks")}>
          ✅ {pending === "tasks" ? "Añadiendo…" : `Añadir ${tasks === 1 ? "1 tarea" : `${tasks} tareas`}`}
        </button>
      )}
      <button type="button" className={btn} onClick={speak} aria-pressed={speaking}>
        {speaking ? "⏹️ Parar" : "🔊 Escuchar"}
      </button>
    </div>
  );
}
