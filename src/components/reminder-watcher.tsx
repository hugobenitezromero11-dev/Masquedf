"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Reminder } from "@/lib/tools/reminders";

const FIRED_KEY = "despacho:recordatorios-avisados";
const POLL_MS = 5 * 60 * 1000;

function loadFired(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(FIRED_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

/**
 * Avisa de los recordatorios mientras la app está abierta: notificación del
 * navegador (si el usuario la permite) y aviso dentro de la página.
 * Para avisos con la app cerrada, cada tarea/cita se puede exportar a .ics.
 */
export function ReminderWatcher() {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [toasts, setToasts] = useState<Reminder[]>([]);
  const timers = useRef<number[]>([]);

  const fire = useCallback((r: Reminder) => {
    const fired = loadFired();
    if (fired.has(`${r.id}@${r.at}`)) return;
    fired.add(`${r.id}@${r.at}`);
    localStorage.setItem(FIRED_KEY, JSON.stringify([...fired].slice(-500)));
    setToasts((t) => [...t.filter((x) => x.id !== r.id), r]);
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(r.kind === "cita" ? "Cita próxima" : "Recordatorio de tarea", { body: r.title });
    }
  }, []);

  const schedule = useCallback(async () => {
    try {
      const res = await fetch("/api/recordatorios", { cache: "no-store" });
      if (!res.ok) return;
      const { reminders } = (await res.json()) as { reminders: Reminder[] };
      timers.current.forEach(clearTimeout);
      timers.current = reminders.map((r) =>
        window.setTimeout(() => fire(r), Math.max(0, new Date(r.at).getTime() - Date.now())),
      );
    } catch {
      // Sin conexión: se reintentará en el siguiente ciclo.
    }
  }, [fire]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPermission("Notification" in window ? Notification.permission : "unsupported");
    void schedule();
    const id = window.setInterval(schedule, POLL_MS);
    return () => {
      clearInterval(id);
      timers.current.forEach(clearTimeout);
    };
  }, [schedule]);

  return (
    <>
      {permission === "default" && (
        <button
          type="button"
          onClick={async () => setPermission(await Notification.requestPermission())}
          className="w-full rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-left text-xs font-medium text-brand-900 hover:bg-brand-100"
        >
          🔔 Activar avisos del navegador
        </button>
      )}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm shadow-lg">
            <p className="font-semibold text-amber-950">{t.kind === "cita" ? "Cita próxima" : "Recordatorio"}</p>
            <p className="mt-0.5 text-amber-900">{t.title}</p>
            <div className="mt-2 flex gap-3 text-xs">
              <Link href={t.href} className="font-medium text-brand-700 underline">Ver</Link>
              <button type="button" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-slate-600 underline">
                Cerrar
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
