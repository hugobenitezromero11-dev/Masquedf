/**
 * Dibuja la imagen para compartir de «¿Cuánto me queda de una factura?»
 * (1080×1350, formato vertical de Instagram). Solo navegador.
 */
import { quedaMood, type FacturaQueda } from "./factura-queda";

const eur = (c: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: c % 100 === 0 ? 0 : 2, useGrouping: "always" }).format(c / 100);

export const CARD_W = 1080;
export const CARD_H = 1350;

export const SEGMENTS = [
  { key: "queda", label: "Me queda", color: "#22c55e" },
  { key: "irpf", label: "IRPF", color: "#f97316" },
  { key: "cuota", label: "Cuota de autónomos", color: "#ec4899" },
  { key: "gastos", label: "Gastos", color: "#38bdf8" },
] as const;

function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rad: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, rad);
}

function fit(g: CanvasRenderingContext2D, text: string, max: number, size: number, weight: number, family: string) {
  let s = size;
  do {
    g.font = `${weight} ${s}px ${family}`;
    s -= 4;
  } while (g.measureText(text).width > max && s > 20);
}

export function drawShareCard(canvas: HTMLCanvasElement, r: FacturaQueda, url: string) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const g = canvas.getContext("2d");
  if (!g) return;
  const css = getComputedStyle(document.documentElement);
  const display = `${css.getPropertyValue("--font-bricolage").trim() || ""}, ui-sans-serif, system-ui, sans-serif`.replace(/^, /, "");
  const sans = `${css.getPropertyValue("--font-jakarta").trim() || ""}, ui-sans-serif, system-ui, sans-serif`.replace(/^, /, "");

  // Fondo
  const bg = g.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, "#312e81");
  bg.addColorStop(0.55, "#6d28d9");
  bg.addColorStop(1, "#c026d3");
  g.fillStyle = bg;
  g.fillRect(0, 0, CARD_W, CARD_H);
  for (const [x, y, rad, a] of [[930, 120, 260, 0.18], [120, 1220, 300, 0.14], [980, 980, 160, 0.1]] as const) {
    const o = g.createRadialGradient(x, y, 0, x, y, rad);
    o.addColorStop(0, `rgba(255,255,255,${a})`);
    o.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = o;
    g.fillRect(0, 0, CARD_W, CARD_H);
  }

  const X = 80;
  const W = CARD_W - 2 * X;
  g.textBaseline = "alphabetic";
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.font = `700 44px ${sans}`;
  g.fillText(`De una factura de ${eur(r.base)}`, X, 170);

  g.fillStyle = "#ffffff";
  g.font = `800 64px ${display}`;
  g.fillText("me quedan", X, 260);

  // Cifra grande con sombra 3D
  const big = eur(r.queda);
  fit(g, big, W, 210, 800, display);
  for (let i = 12; i > 0; i -= 2) {
    g.fillStyle = `rgba(30,10,60,${0.12 + (12 - i) * 0.01})`;
    g.fillText(big, X + i * 0.6, 450 + i);
  }
  g.fillStyle = "#bbf7d0";
  g.fillText(big, X, 450);

  g.fillStyle = "#ffffff";
  fit(g, quedaMood(r.pct), W, 52, 700, sans);
  g.fillText(quedaMood(r.pct), X, 540);

  // Barra apilada
  const barY = 600;
  const barH = 96;
  round(g, X, barY + 10, W, barH, 30);
  g.fillStyle = "rgba(20,8,50,0.35)";
  g.fill();
  g.save();
  round(g, X, barY, W, barH, 30);
  g.clip();
  const total = Math.max(1, r.base);
  let x = X;
  for (const s of SEGMENTS) {
    const v = Math.max(0, r[s.key]);
    const w = (v / total) * W;
    g.fillStyle = s.color;
    g.fillRect(x, barY, w + 1, barH);
    x += w;
  }
  const shine = g.createLinearGradient(0, barY, 0, barY + barH);
  shine.addColorStop(0, "rgba(255,255,255,0.35)");
  shine.addColorStop(0.5, "rgba(255,255,255,0)");
  g.fillStyle = shine;
  g.fillRect(X, barY, W, barH);
  g.restore();

  // Leyenda
  let y = 800;
  for (const s of SEGMENTS) {
    const v = Math.max(0, r[s.key]);
    const pct = Math.round((v / total) * 100);
    g.fillStyle = s.color;
    round(g, X, y - 36, 44, 44, 12);
    g.fill();
    g.fillStyle = "#ffffff";
    g.font = `700 42px ${sans}`;
    g.fillText(s.label, X + 70, y);
    g.textAlign = "right";
    g.font = `800 42px ${sans}`;
    g.fillText(`${eur(v)} · ${pct} %`, X + W, y);
    g.textAlign = "left";
    y += 80;
  }
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = `600 32px ${sans}`;
  g.fillText(`+ ${eur(r.iva)} de IVA, que no es mío: es de Hacienda`, X, y + 4);

  // Pie
  round(g, X, 1170, W, 110, 30);
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.fill();
  g.fillStyle = "#4c1d95";
  g.font = `800 40px ${display}`;
  g.fillText("¿Y a ti cuánto te queda?", X + 36, 1220);
  g.fillStyle = "#6b21a8";
  fit(g, url, W - 72, 30, 700, sans);
  g.fillText(url, X + 36, 1262);
}
