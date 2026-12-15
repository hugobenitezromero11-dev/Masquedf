"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { encodeMp3 } from "@/lib/tools/mp3";
import { Dropzone, formatSize } from "../converter/converter";
import { cx } from "../ui";
import { Panel, PrivacyNote, Range, saveBlob, Segmented } from "./shared";

const MAX = 500 * 1024 * 1024;
type Source = { name: string; buffer: AudioBuffer; size: number };
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${s < 60 ? `,${Math.floor((s % 1) * 10)}` : ""}`;

async function decodeFile(blob: Blob): Promise<AudioBuffer> {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx({ sampleRate: 44100 });
  try {
    return await ctx.decodeAudioData(await blob.arrayBuffer());
  } catch {
    throw new Error("No se encontró audio en el archivo, o tu navegador no puede leer este formato. Prueba con MP4, MOV, WEBM, M4A, WAV u OGG.");
  } finally {
    void ctx.close();
  }
}

function Waveform({ buffer, start, end }: { buffer: AudioBuffer; start: number; end: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const W = (c.width = c.clientWidth * 2);
    const H = (c.height = 160);
    const ctx = c.getContext("2d")!;
    const data = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / W));
    ctx.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x++) {
      let max = 0;
      for (let i = x * step; i < (x + 1) * step && i < data.length; i += 8) max = Math.max(max, Math.abs(data[i]));
      const t = (x / W) * buffer.duration;
      ctx.fillStyle = t >= start && t <= end ? "#6366f1" : "#cbd5e1";
      const h = Math.max(2, max * H * 0.95);
      ctx.fillRect(x, (H - h) / 2, 1, h);
    }
  }, [buffer, start, end]);
  return <canvas ref={ref} className="h-20 w-full rounded-lg bg-slate-50" aria-hidden="true" />;
}

function Extractor({ source, onReset }: { source: Source; onReset: () => void }) {
  const dur = source.buffer.duration;
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(dur);
  const [kbps, setKbps] = useState<"128" | "192" | "320">("192");
  const [mono, setMono] = useState(false);
  const [normalize, setNormalize] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  async function make() {
    setProgress(0);
    const b = source.buffer;
    const a = Math.floor(start * b.sampleRate);
    const z = Math.max(a + 1, Math.floor(end * b.sampleRate));
    let chans = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i).slice(a, z));
    if (mono && chans.length === 2) chans = [chans[0].map((v, i) => (v + chans[1][i]) / 2)];
    if (normalize) {
      let peak = 0;
      for (const ch of chans) for (let i = 0; i < ch.length; i += 4) peak = Math.max(peak, Math.abs(ch[i]));
      const gain = peak > 0.01 ? Math.min(4, 0.95 / peak) : 1;
      if (gain !== 1) chans = chans.map((ch) => ch.map((v) => v * gain));
    }
    const blob = await encodeMp3(chans, b.sampleRate, Number(kbps) as 128 | 192 | 320, setProgress);
    const name = (source.name.replace(/\.[^.]+$/, "") || "audio") + ".mp3";
    setResult({ blob, url: URL.createObjectURL(blob), name });
    setProgress(null);
  }

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{source.name}</p>
          <p className="text-xs text-slate-500">{fmtTime(dur)} · {formatSize(source.size)} · {source.buffer.numberOfChannels > 1 ? "estéreo" : "mono"}</p>
        </div>
        <button type="button" onClick={onReset} className="text-sm font-medium text-brand-700 hover:underline">Cambiar archivo</button>
      </div>
      <div className="mt-4"><Waveform buffer={source.buffer} start={start} end={end} /></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Range id="au-a" label="Empieza en" value={start} min={0} max={dur} step={0.1} onChange={(v) => setStart(Math.min(v, end - 0.5))} format={fmtTime} />
        <Range id="au-b" label="Termina en" value={end} min={0} max={dur} step={0.1} onChange={(v) => setEnd(Math.max(v, start + 0.5))} format={fmtTime} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Segmented id="au-q" label="Calidad del MP3" value={kbps} onChange={setKbps} options={[{ id: "128", label: "128 kbps" }, { id: "192", label: "192 kbps" }, { id: "320", label: "320 kbps" }]} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} className="accent-brand-600" /> Subir volumen al máximo sin distorsión</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} className="accent-brand-600" /> Mono (pesa la mitad)</label>
      </div>
      <button type="button" onClick={make} disabled={progress !== null} className="relative mt-5 w-full overflow-hidden rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-wait">
        {progress !== null && <motion.span className="absolute inset-y-0 left-0 bg-white/25" animate={{ width: `${progress * 100}%` }} />}
        <span className="relative">{progress !== null ? `Creando MP3… ${Math.round(progress * 100)} %` : `Crear MP3 (${fmtTime(end - start)})`}</span>
      </button>
      {result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl bg-emerald-50 p-4" aria-live="polite">
          <p className="font-semibold text-emerald-800">¡Listo! {result.name} · {formatSize(result.blob.size)}</p>
          <audio controls src={result.url} className="mt-2 w-full" />
          <button type="button" onClick={() => saveBlob(result.blob, result.name)} className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">Descargar MP3</button>
        </motion.div>
      )}
    </Panel>
  );
}

function Recorder({ onDone }: { onDone: (blob: Blob) => void }) {
  const [state, setState] = useState<"idle" | "rec" | "denied">("idle");
  const [secs, setSecs] = useState(0);
  const [level, setLevel] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);

  async function start() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setState("denied");
      return;
    }
    const chunks: Blob[] = [];
    const mr = new MediaRecorder(stream);
    rec.current = mr;
    const ac = new AudioContext();
    const an = ac.createAnalyser();
    an.fftSize = 256;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.frequencyBinCount);
    const t0 = Date.now();
    let raf = 0;
    const tick = () => {
      an.getByteTimeDomainData(buf);
      let peak = 0;
      for (const v of buf) peak = Math.max(peak, Math.abs(v - 128) / 128);
      setLevel(peak);
      setSecs((Date.now() - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    tick();
    stop.current = () => {
      cancelAnimationFrame(raf);
      if (mr.state !== "inactive") mr.stop();
      stream.getTracks().forEach((t) => t.stop());
      if (ac.state !== "closed") void ac.close().catch(() => {});
      stop.current = () => {};
    };
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      setState("idle");
      setLevel(0);
      onDone(new Blob(chunks, { type: mr.mimeType || "audio/webm" }));
    };
    mr.start(500);
    setState("rec");
    setSecs(0);
  }

  const recording = state === "rec";
  return (
    <Panel className="flex flex-col items-center text-center">
      <div className="relative grid h-40 w-40 place-items-center">
        {recording &&
          [0, 1, 2].map((i) => (
            <motion.span key={i} className="absolute inset-0 rounded-full bg-rose-400/30" animate={{ scale: [1, 1.5 + level], opacity: [0.5, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.5 }} />
          ))}
        <motion.button
          type="button"
          onClick={recording ? () => stop.current() : start}
          whileTap={{ scale: 0.94 }}
          animate={{ scale: recording ? 1 + level * 0.25 : 1 }}
          aria-label={recording ? "Detener grabación" : "Empezar a grabar"}
          className={cx("relative grid h-28 w-28 place-items-center rounded-full text-white shadow-xl", recording ? "bg-rose-600" : "bg-gradient-to-br from-rose-500 to-fuchsia-600")}
        >
          {recording ? <span className="h-8 w-8 rounded-md bg-white" /> : <span className="h-9 w-9 rounded-full bg-white" />}
        </motion.button>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums" aria-live="off">{fmtTime(secs)}</p>
      <p className="text-sm text-slate-500" aria-live="polite">{recording ? "Grabando… pulsa para terminar" : state === "denied" ? "No hay permiso para usar el micrófono." : "Pulsa para grabar tu voz, una reunión o una idea"}</p>
    </Panel>
  );
}

export function AudioTool() {
  const [mode, setMode] = useState<"video" | "grabar">("video");
  const [source, setSource] = useState<Source | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(blob: Blob, name: string) {
    setError("");
    if (blob.size > MAX) return setError("El archivo supera 500 MB.");
    setLoading(true);
    try {
      setSource({ name, buffer: await decodeFile(blob), size: blob.size });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo leer el archivo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <Segmented id="audio-mode" label="Modo" value={mode} onChange={(m) => { setMode(m); setSource(null); setError(""); }} options={[{ id: "video", label: "Vídeo o audio → MP3" }, { id: "grabar", label: "Grabadora" }]} />
      {source ? (
        <Extractor source={source} onReset={() => setSource(null)} />
      ) : mode === "video" ? (
        <Dropzone accept="video/*,audio/*,.mkv,.m4a,.opus" onFiles={(f) => f[0] && load(f[0], f[0].name)} title={loading ? "Leyendo el audio…" : "Arrastra un vídeo o audio tuyo"} hint="MP4, MOV, WEBM, M4A, WAV, OGG… hasta 500 MB. Te damos el MP3 para escucharlo donde quieras." />
      ) : (
        <Recorder onDone={(b) => load(b, `grabacion-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-")}.webm`)} />
      )}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <PrivacyNote>El audio se procesa en tu dispositivo. Úsalo con tus propios vídeos y grabaciones o con contenido que tengas derecho a usar.</PrivacyNote>
    </div>
  );
}
