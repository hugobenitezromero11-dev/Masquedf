"use client";

import { useEffect, useRef } from "react";
import * as T from "three";
import { canvas, clamp, coinMaker, ease, face, mix, slab, studio, texture } from "@/components/motion/three-kit";

/**
 * Escena 3D de la portada: una factura de papel que se paga, las monedas que entran
 * en el móvil y el balance que sube. Se carga aparte (no retrasa el texto ni los botones),
 * se para si no se ve y se queda quieta con «reducir movimiento».
 */

type V6 = [number, number, number, number, number, number];
const LOOP = 14;
const eur = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }) + " €";

function mount(host: HTMLElement, still: boolean): () => void {
  const font = getComputedStyle(document.body).fontFamily;
  const { renderer, scene, cam, dispose } = studio(host);
  const wall = new T.Mesh(new T.PlaneGeometry(44, 26), new T.ShadowMaterial({ color: 0x14034f, opacity: 0.5 }));
  wall.position.z = -2.1;
  wall.receiveShadow = true;
  const root = new T.Group();
  scene.add(wall, root);
  cam.position.z = 14;

  /* ---- Factura de papel ---- */
  const { c: pc, x: px } = canvas(1024, 1448);
  const pt = texture(pc);
  const ROWS = [
    ["Diseño de logotipo", "450,00 €"],
    ["Web de una página", "200,99 €"],
    ["Base imponible", "650,99 €"],
    ["IVA 21 %", "136,71 €"],
    ["Retención IRPF 15 %", "−97,65 €"],
  ];
  function drawPaper(stamp: number) {
    const bars = (x: number, y: number, ws: number[]) => ws.forEach((w, i) => px.fillRect(x, y + i * 26, w, 12));
    px.fillStyle = "#fdfcf8";
    px.fillRect(0, 0, 1024, 1448);
    px.fillStyle = "#4b1fc9";
    px.fillRect(0, 0, 1024, 26);
    px.beginPath();
    px.roundRect(80, 96, 78, 78, 20);
    px.fill();
    px.fillStyle = "#fff";
    px.textAlign = "center";
    px.font = `800 50px ${font}`;
    px.fillText("M", 119, 153);
    px.textAlign = "left";
    px.fillStyle = "#1b0b4d";
    px.font = `800 38px ${font}`;
    px.fillText("Tu negocio", 182, 149);
    px.fillStyle = "#cdc8da";
    bars(80, 230, [270, 220, 250]);
    bars(650, 230, [294, 240, 180]);
    px.fillStyle = "#1b0b4d";
    px.font = `800 54px ${font}`;
    px.fillText("Factura F-2026-0002", 80, 430);
    px.strokeStyle = "#dcd6ea";
    px.lineWidth = 2;
    ROWS.forEach(([a, b], i) => {
      const y = 540 + i * 88;
      px.font = `600 32px ${font}`;
      px.fillStyle = "#3b3352";
      px.textAlign = "left";
      px.fillText(a, 80, y);
      px.textAlign = "right";
      px.fillText(b, 944, y);
      px.beginPath();
      px.moveTo(80, y + 32);
      px.lineTo(944, y + 32);
      px.stroke();
    });
    px.fillStyle = "#4b1fc9";
    px.beginPath();
    px.roundRect(470, 1010, 474, 140, 20);
    px.fill();
    px.fillStyle = "#fff";
    px.textAlign = "left";
    px.font = `700 27px ${font}`;
    px.fillText("Total", 502, 1058);
    px.font = `800 58px ${font}`;
    px.fillText("690,05 €", 502, 1122);
    px.fillStyle = "#cdc8da";
    [860, 820, 850, 520].forEach((w, i) => px.fillRect(80, 1262 + i * 20, w, 9));
    if (stamp > 0) {
      const k = 1 + (1 - stamp) * 1.4;
      px.save();
      px.globalAlpha = clamp(stamp * 1.4) * 0.92;
      px.translate(268, 1084);
      px.rotate(-0.16);
      px.scale(k, k);
      px.strokeStyle = px.fillStyle = "#0a9b62";
      px.lineWidth = 9;
      px.beginPath();
      px.roundRect(-172, -58, 344, 116, 18);
      px.stroke();
      px.textAlign = "center";
      px.font = `800 66px ${font}`;
      px.fillText("PAGADA", 0, 24);
      px.restore();
    }
    pt.needsUpdate = true;
  }
  const PW = 2.62;
  const PH = 3.7;
  const pg = new T.PlaneGeometry(PW, PH, 24, 48);
  const base = Float32Array.from(pg.attributes.position.array);
  const paper = new T.Mesh(pg, new T.MeshStandardMaterial({ map: pt, roughness: 0.86, side: T.DoubleSide, envMapIntensity: 0.8 }));
  paper.castShadow = true;
  root.add(paper);
  /** f=1 doblada en tres, f=0 abierta con pliegues suaves. */
  function fold(f: number, t: number) {
    const p = pg.attributes.position;
    const H = PH / 3;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      let Y = y;
      let Z = 0.09 * ((x / PW) * 2) ** 2 + 0.05 * Math.sin(x * 1.6 + y * 1.1 + t * 0.9) * (1 - f);
      const over = Math.abs(y) - H / 2;
      if (over > 0) {
        const a = f * 2.75 + 0.13;
        Y = Math.sign(y) * (H / 2 + Math.cos(a) * over);
        Z += Math.sin(a) * over;
      }
      p.setXYZ(i, x, Y, Z);
    }
    p.needsUpdate = true;
    pg.computeVertexNormals();
  }

  /* ---- Móvil ---- */
  const phone = new T.Group();
  root.add(phone);
  const W = 1.66;
  const H = 3.44;
  const D = 0.18;
  const metal = new T.MeshPhysicalMaterial({ color: 0x34313d, metalness: 1, roughness: 0.27 });
  const add = (g: T.BufferGeometry, m: T.Material, z = 0) => {
    const o = new T.Mesh(g, m);
    o.position.z = z;
    phone.add(o);
    return o;
  };
  add(slab(W, H, 0.27, D, 0.045), metal).castShadow = true;
  add(face(W - 0.07, H - 0.07, 0.24), new T.MeshPhysicalMaterial({ color: 0x050409, roughness: 0.08, clearcoat: 1 }), D / 2 + 0.002);
  const { c: sc, x: sx } = canvas(640, 1360);
  const st = texture(sc);
  add(face(W - 0.16, H - 0.16, 0.2), new T.MeshBasicMaterial({ map: st, toneMapped: false }), D / 2 + 0.005);
  add(face(0.42, 0.12, 0.06), new T.MeshBasicMaterial({ color: 0x000000 }), D / 2 + 0.008).position.y = H / 2 - 0.2;
  add(face(W - 0.07, H - 0.07, 0.24), new T.MeshPhysicalMaterial({ transparent: true, opacity: 0.07, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }), D / 2 + 0.011);
  for (const [y, h, k] of [[0.75, 0.5, 1], [0.9, 0.28, -1], [0.5, 0.28, -1]]) {
    const b = add(slab(0.06, h, 0.025, 0.07, 0.012), metal);
    b.position.set(k * (W / 2 + 0.004), y, 0);
  }
  const BARS = [[52, 38], [64, 45], [58, 52], [76, 49], [70, 58], [92, 61]];
  function drawScreen(paid: number) {
    const box = (x: number, y: number, w: number, h: number, r: number, f: string) => {
      sx.fillStyle = f;
      sx.beginPath();
      sx.roundRect(x, y, w, h, r);
      sx.fill();
    };
    const text = (s: string, x: number, y: number, size: number, f: string, w = 700) => {
      sx.fillStyle = f;
      sx.font = `${w} ${size}px ${font}`;
      sx.fillText(s, x, y);
    };
    sx.textAlign = "left";
    sx.fillStyle = "#f4f0ff";
    sx.fillRect(0, 0, 640, 1360);
    sx.fillStyle = "#4b1fc9";
    sx.beginPath();
    sx.roundRect(0, -60, 640, 480, 54);
    sx.fill();
    text("Balance de diciembre", 48, 192, 30, "#ddd0ff");
    text(eur(1240.5 + 690.05 * paid), 48, 276, 70, "#fff", 800);
    box(48, 316, 262, 56, 28, "#ffc61a");
    text("Impuestos al día", 74, 353, 24, "#2a1600", 800);
    box(40, 456, 560, 380, 36, "#fff");
    text("Ingresos y gastos", 76, 520, 30, "#1b0b4d", 800);
    BARS.forEach(([a, b], i) => {
      const k = i === 5 ? 1 + paid * 0.22 : 1;
      box(82 + i * 84, 800 - a * 2.1 * k, 28, a * 2.1 * k, 9, "#5a2be0");
      box(114 + i * 84, 800 - b * 2.1, 28, b * 2.1, 9, "#ffc61a");
    });
    ["Enviar presupuesto a Lucía", "Pagar cuota de autónomos", "Revisar gastos del mes"].forEach((s, i) => {
      const y = 868 + i * 108;
      box(40, y, 560, 92, 28, "#fff");
      box(66, y + 26, 40, 40, 13, i < 2 ? "#0a9b62" : "#ddd0ff");
      if (i < 2) {
        sx.strokeStyle = "#fff";
        sx.lineWidth = 6;
        sx.lineCap = sx.lineJoin = "round";
        sx.beginPath();
        sx.moveTo(76, y + 47);
        sx.lineTo(84, y + 55);
        sx.lineTo(97, y + 38);
        sx.stroke();
      }
      text(s, 128, y + 56, 28, i < 2 ? "#8b7fb0" : "#1b0b4d");
    });
    box(40, 1212, 560, 96, 34, "#5a2be0");
    sx.textAlign = "center";
    text("Nueva factura", 320, 1272, 33, "#fff", 800);
    if (paid > 0) {
      const y = mix(-140, 84, ease(clamp(paid * 3)));
      sx.shadowColor = "rgba(20,3,79,.45)";
      sx.shadowBlur = 34;
      sx.shadowOffsetY = 14;
      box(28, y, 584, 132, 40, "#fff");
      sx.shadowColor = "transparent";
      box(52, y + 28, 76, 76, 22, "#0a9b62");
      text("€", 90, y + 82, 46, "#fff", 800);
      sx.textAlign = "left";
      text("Factura cobrada", 152, y + 60, 28, "#5a4c86");
      text("+690,05 €", 152, y + 102, 40, "#1b0b4d", 800);
    }
    st.needsUpdate = true;
  }

  /* ---- Tique y monedas ---- */
  const { c: tc, x: tx } = canvas(300, 900);
  tx.fillStyle = "#fff";
  tx.fillRect(0, 0, 300, 900);
  tx.fillStyle = "#3b3748";
  tx.font = `800 34px ${font}`;
  tx.textAlign = "center";
  tx.fillText("TIQUE", 150, 70);
  for (let i = 0; i < 15; i++) {
    tx.fillRect(30, 120 + i * 46, 90 + ((i * 53) % 70), 12);
    tx.fillRect(225, 120 + i * 46, 45, 12);
  }
  const tg = new T.PlaneGeometry(0.95, 2.9, 6, 60);
  const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const v = (tp.getY(i) + 1.45) / 2.9;
    const R = 0.44 + 0.65 * v;
    tp.setY(i, -Math.cos(v * 2.9) * R);
    tp.setZ(i, Math.sin(v * 2.9) * R);
  }
  tg.computeVertexNormals();
  const ticket = new T.Mesh(tg, new T.MeshStandardMaterial({ map: texture(tc), side: T.DoubleSide, roughness: 0.8 }));
  ticket.castShadow = true;
  root.add(ticket);

  const coin = coinMaker(font);
  const COINS = [[0.1, 2.3, 0.2, 1.05], [2.2, 2.15, 0.9, 0.85], [2.25, -2.3, 0.8, 1.2]];
  const coins = COINS.map(() => {
    const g = coin();
    root.add(g);
    return g;
  });

  const A: V6 = [-1.05, 0.1, -0.5, -0.08, 0.38, 0.09];
  const B: V6 = [1.0, -0.15, 1.1, -0.06, -0.42, -0.09];
  const lean = { x: 0, y: 0, X: 0, Y: 0 };
  const onMove = (e: PointerEvent) => {
    lean.X = e.clientX / innerWidth - 0.5;
    lean.Y = e.clientY / innerHeight - 0.5;
  };
  addEventListener("pointermove", onMove, { passive: true });

  let stampKey = -1;
  let paidKey = -1;
  function render(t: number, dt: number) {
    const q = still ? 1 : 1 - Math.exp(-dt * 4);
    lean.x += (lean.X - lean.x) * q;
    lean.y += (lean.Y - lean.y) * q;
    const p = still ? 7 : t < 1.6 ? 0 : (t - 1.6) % LOOP;
    const out = clamp((p - 12.4) / 0.9); // vuelta al principio, sin saltos
    const stamp = Math.round(clamp((p - 2.6) / 0.28) * (1 - out) * 20) / 20;
    const paid = Math.round(ease(clamp((p - 4) / 1.5)) * (1 - ease(out)) * 60) / 60;
    if (stamp !== stampKey) drawPaper((stampKey = stamp));
    if (paid !== paidKey) drawScreen((paidKey = paid));
    const intro = still ? 1 : ease(clamp(t / 1.5));
    const hit = Math.exp(-Math.max(0, p - 2.88) * 7) * (p > 2.88 ? 1 : 0);
    fold(1 - (still ? 1 : ease(clamp((t - 0.35) / 1.4))), t);
    paper.position.set(A[0] - (1 - intro) * 4, A[1] + Math.sin(t * 0.8) * 0.07, A[2] - hit * 0.35);
    paper.rotation.set(A[3] + lean.y * 0.2 - hit * 0.12, A[4] + lean.x * 0.32 + (1 - intro) * 1.4, A[5] + Math.sin(t * 0.6) * 0.02);
    phone.position.set(B[0] + (1 - intro) * 3.5, B[1] + Math.sin(t * 0.9 + 1.4) * 0.09 - (1 - intro) * 2, B[2]);
    phone.rotation.set(B[3] + lean.y * 0.26 + Math.sin(t * 0.7) * 0.02, B[4] + lean.x * 0.48 + Math.sin(t * 0.5) * 0.05 - (1 - intro) * 2.2, B[5]);
    ticket.position.set(-2.45 - (1 - intro) * 2, -1.75 + Math.sin(t * 0.7 + 2) * 0.08, -0.6);
    ticket.rotation.set(0.25, 0.7 + Math.sin(t * 0.4) * 0.12, -0.35);
    coins.forEach((o, i) => {
      const [x, y, z, k] = COINS[i];
      const g = still ? 0 : ease(clamp((p - 3.2 - i * 0.22) / 0.9)) * (1 - ease(clamp((p - 11.6 - i * 0.15) / 0.9)));
      const s = clamp((1 - g) * 2.4) * k * (still ? 1 : clamp((t - 0.7 - i * 0.15) / 0.5));
      o.visible = s > 0.02;
      o.scale.setScalar(Math.max(0.001, s));
      o.position.set(mix(x, B[0], g), mix(y + Math.sin(t * 1.1 + i * 2) * 0.1, B[1], g) + Math.sin(g * Math.PI) * 1.1, mix(z, B[2] + 0.35, g));
      o.rotation.set(0.25, t * 0.8 + i + g * 13, 0.15);
    });
    renderer.render(scene, cam);
  }

  // Empieza con buena definición y la baja si el dispositivo no llega a unos 40 fps.
  let quality = 1;
  function size() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    const wide = w >= 960;
    renderer.setPixelRatio(Math.max(0.8, Math.min(devicePixelRatio, wide ? 1.75 : 1.5) * quality));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const vw = (7.5 * w) / h;
    root.position.set(wide ? vw * 0.235 : 0, -0.05, 0);
    root.scale.setScalar(Math.min(1.12, wide ? (vw * 0.5) / 5.9 : vw / 6.6));
    if (still) render(0, 1);
  }
  let raf = 0;
  let last = 0;
  let t = 0;
  let seen = true;
  let slow = 16;
  const frame = (n: number) => {
    raf = requestAnimationFrame(frame);
    const gap = n - last;
    const dt = Math.min(0.05, gap / 1000);
    last = n;
    if (!seen || document.hidden) return;
    if (gap < 250 && t > 1) {
      slow = slow * 0.95 + gap * 0.05;
      if (slow > 25 && quality > 0.55) {
        quality -= 0.2;
        slow = 16;
        size();
      }
    }
    t += dt;
    render(t, dt);
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(host);
  const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
  io.observe(host);
  if (!still) raf = requestAnimationFrame(frame);
  renderer.domElement.style.opacity = "1";

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    removeEventListener("pointermove", onMove);
    dispose();
  };
}

export default function HeroScene({ onFail }: { onFail: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let dead = false;
    // Espera a la tipografía para que el papel y la pantalla salgan con la letra de la marca.
    void document.fonts.ready.then(() => {
      if (dead || !ref.current) return;
      try {
        stop = mount(ref.current, matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch {
        onFail();
      }
    });
    return () => {
      dead = true;
      stop?.();
    };
  }, [onFail]);
  return <div ref={ref} aria-hidden="true" className="absolute inset-0" />;
}
