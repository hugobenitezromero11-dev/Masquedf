/** Manda un error de JavaScript del navegador al servidor para poder arreglarlo. */
export function reportClientError(m: string, s?: string, src?: string) {
  const data = JSON.stringify({ m, s: s ?? "", src: src ?? "", p: window.location.pathname });
  try {
    if (navigator.sendBeacon?.("/api/client-error", new Blob([data], { type: "application/json" }))) return;
  } catch {
    /* sigue con fetch */
  }
  fetch("/api/client-error", { method: "POST", body: data, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}
