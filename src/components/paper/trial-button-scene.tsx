"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { canvas, clamp, coinMaker, ease, face, slab, studio, texture } from "@/components/motion/three-kit";

/** Botón físico en 3D: cae con rebote, sigue al puntero, se levanta al acercarse y se hunde al pulsar. */

const bounce = (t: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

function mount(host: HTMLElement, link: HTMLElement, label: string, still: boolean) {
  const font = getComputedStyle(document.body).fontFamily;
  const { renderer, scene, cam, sun, dispose } = studio(host);
  sun.position.set(-4, 6, 8);
  sun.intensity = 3.1;
  scene.environmentIntensity = 0.78;
  const g = new T.Group();
  scene.add(g);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ color: 0x10023f, opacity: 0.55 }));
  floor.position.z = -0.3;
  floor.receiveShadow = true;
  const rim = new T.Mesh(slab(5.9, 2.05, 1.02, 0.5, 0.11), new T.MeshPhysicalMaterial({ color: 0xe9e4f6, metalness: 1, roughness: 0.16 }));
  rim.castShadow = true;
  const well = new T.Mesh(face(5.5, 1.66, 0.83), new T.MeshStandardMaterial({ color: 0x1b0b4d, roughness: 0.6 }));
  const cap = new T.Group();
  const body = new T.Mesh(slab(5.34, 1.5, 0.75, 0.72, 0.2), new T.MeshPhysicalMaterial({ color: 0xffd21a, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }));
  body.castShadow = true;
  const { c, x } = canvas(1600, 420);
  x.font = `800 176px ${font}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#fff3b8";
  x.fillText(label, 800, 221);
  x.fillStyle = "#2a1200";
  x.fillText(label, 800, 215);
  const text = new T.Mesh(new T.PlaneGeometry(4.75, (4.75 * 420) / 1600), new T.MeshBasicMaterial({ map: texture(c), transparent: true, toneMapped: false }));
  text.position.z = 0.363;
  cap.add(body, text);
  const glow = new T.PointLight(0xffd24a, 0, 9);
  glow.position.z = 2.2;
  g.add(floor, rim, well, cap, glow);
  const coin = coinMaker(font);
  const coins = [0, 1, 2].map(() => {
    const o = coin();
    g.add(o);
    return o;
  });

  let hover = 0;
  let press = 0;
  let until = 0;
  const ptr = { x: 0, y: 0, X: 0, Y: 0 };
  const ac = new AbortController();
  const on = (el: EventTarget, type: string, f: (e: PointerEvent) => void) => el.addEventListener(type, f as EventListener, { signal: ac.signal });
  on(link, "pointerenter", () => (hover = 1));
  on(link, "pointerleave", () => (hover = 0));
  on(link, "focus", () => (hover = 1));
  on(link, "blur", () => (hover = 0));
  on(link, "pointerdown", () => {
    press = 1;
    until = performance.now() + 260;
  });
  on(window, "pointerup", () => setTimeout(() => (press = 0), Math.max(0, until - performance.now())));
  on(window, "pointermove", (e) => {
    ptr.X = e.clientX / innerWidth - 0.5;
    ptr.Y = e.clientY / innerHeight - 0.5;
  });

  let H = 0;
  let P = 0;
  function render(t: number, dt: number) {
    const e = still ? 9 : t;
    const q = 1 - Math.exp(-dt * 9);
    H += (hover - H) * q;
    P += (press - P) * (1 - Math.exp(-dt * 26));
    ptr.x += (ptr.X - ptr.x) * q * 0.6;
    ptr.y += (ptr.Y - ptr.y) * q * 0.6;
    const d = clamp((e - 0.15) / 0.95);
    const b = bounce(d);
    const beat = still ? 0 : Math.max(0, Math.sin(e * 2.6)) ** 8 * 0.07;
    g.position.y = 0.12;
    g.rotation.set(-0.5 + ptr.y * 0.3 + (1 - d) * 0.5, ptr.x * 0.4 - (1 - ease(d)) * 0.6, 0);
    rim.position.z = (1 - b) * 4;
    well.position.z = 0.254 + (1 - b) * 4;
    cap.position.z = 0.36 + (1 - bounce(clamp((e - 0.55) / 0.8))) * 5 + H * 0.13 + beat - P * 0.42;
    glow.intensity = (1 + H * 9 + beat * 40) * clamp(e - 1);
    scene.environmentRotation.y = still ? 0 : e * 0.35;
    coins.forEach((o, i) => {
      const k = clamp((e - 0.95 - i * 0.16) / 0.9);
      const z = 1 - bounce(k);
      o.position.set([-1.5, 0.15, 1.65][i], [-1.5, -1.62, -1.47][i], -0.19 + z * 5);
      o.rotation.set(z * 5, z * 3, [0.3, -0.2, 0.5][i]);
      o.visible = k > 0;
    });
    renderer.render(scene, cam);
  }
  const size = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z = Math.max(7.6, 6.35 / (2 * Math.tan(Math.PI / 12) * cam.aspect));
    cam.updateProjectionMatrix();
    if (still) render(0, 1);
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(host);
  let raf = 0;
  let t = 0;
  let last = performance.now();
  const frame = (n: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (n - last) / 1000));
    last = n;
    t += dt;
    render(t, dt);
  };
  if (!still) raf = requestAnimationFrame(frame);
  renderer.domElement.style.opacity = "1";
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    ac.abort();
    dispose();
  };
}

export default function TrialButtonScene({ link, label, onReady }: { link: RefObject<HTMLAnchorElement | null>; label: string; onReady: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || !link.current) return;
    try {
      const stop = mount(ref.current, link.current, label, matchMedia("(prefers-reduced-motion: reduce)").matches);
      onReady();
      return stop;
    } catch {
      /* Sin WebGL se queda el botón normal, que también lleva a la prueba. */
    }
  }, [link, label, onReady]);
  return <div ref={ref} aria-hidden="true" className="absolute inset-0" />;
}
