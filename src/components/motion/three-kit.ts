import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Piezas comunes de las escenas 3D: estudio con luz y sombras, formas redondeadas y monedas. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, x: c.getContext("2d")! };
}
export function texture(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function pill(w: number, h: number, r: number) {
  const s = new T.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export function face(w: number, h: number, r: number) {
  const g = new T.ShapeGeometry(pill(w, h, r), 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
export function slab(w: number, h: number, r: number, d: number, b: number) {
  const g = new T.ExtrudeGeometry(pill(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 28 });
  g.translate(0, 0, b - d / 2);
  return g;
}

export function studio(host: HTMLElement) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  const el = renderer.domElement;
  el.style.cssText = "display:block;width:100%;height:100%;opacity:0;transition:opacity .7s";
  host.appendChild(el);
  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;
  const sun = new T.DirectionalLight(0xfff4e2, 2.5);
  sun.position.set(-5, 7, 9);
  sun.castShadow = true;
  const small = innerWidth < 960;
  sun.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
  sun.shadow.radius = small ? 5 : 9;
  sun.shadow.blurSamples = small ? 8 : 16;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 });
  const rim = new T.DirectionalLight(0xb99cff, 1.6);
  rim.position.set(7, 2, 3);
  scene.add(sun, rim);
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
  const dispose = () => {
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.geometry.dispose();
      const m = o.material as T.MeshStandardMaterial;
      m.map?.dispose();
      m.dispose();
    });
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
    el.remove();
  };
  return { renderer, scene, cam, sun, dispose };
}

/** Monedas doradas con el símbolo grabado. */
export function coinMaker(font: string) {
  const cg = new T.LatheGeometry(
    [[0, -0.075], [0.3, -0.075], [0.32, -0.1], [0.4, -0.1], [0.425, -0.07], [0.425, 0.07], [0.4, 0.1], [0.32, 0.1], [0.3, 0.075], [0, 0.075]].map(([x, y]) => new T.Vector2(x, y)),
    64,
  );
  cg.rotateX(Math.PI / 2);
  const gold = new T.MeshPhysicalMaterial({ color: 0xffcb2e, metalness: 0.5, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
  const { c, x } = canvas(256, 256);
  x.font = `800 190px ${font}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  for (const [f, o] of [["#8a5200", 0], ["#fff0b8", 4], ["#d28a00", 2]] as const) {
    x.fillStyle = f;
    x.fillText("€", 126 + o, 136 + o);
  }
  const engrave = new T.MeshStandardMaterial({ map: texture(c), transparent: true, roughness: 0.35, metalness: 0.4 });
  return () => {
    const g = new T.Group();
    const m = new T.Mesh(cg, gold);
    m.castShadow = true;
    g.add(m);
    for (const k of [1, -1]) {
      const d = new T.Mesh(new T.PlaneGeometry(0.52, 0.52), engrave);
      d.position.z = 0.078 * k;
      if (k < 0) d.rotation.y = Math.PI;
      g.add(d);
    }
    return g;
  };
}
