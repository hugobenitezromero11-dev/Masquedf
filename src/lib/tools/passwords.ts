/** Generador de contraseñas y frases de paso con aleatoriedad criptográfica. */

export type PasswordOptions = { length: number; lower: boolean; upper: boolean; digits: boolean; symbols: boolean; avoidSimilar: boolean };
export type RandomInt = (max: number) => number;

/** Entero uniforme en [0, max) usando crypto.getRandomValues (sin sesgo de módulo). */
export const cryptoInt: RandomInt = (max) => {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
};

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%&*?-_=+.:;",
};
const SIMILAR = /[il1Lo0O|]/g;

export function generatePassword(o: PasswordOptions, rand: RandomInt = cryptoInt): string {
  const groups = (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => o[k])
    .map((k) => (o.avoidSimilar ? SETS[k].replace(SIMILAR, "") : SETS[k]));
  if (!groups.length) groups.push(SETS.lower);
  const length = Math.min(128, Math.max(Math.max(4, groups.length), Math.round(o.length)));
  const all = groups.join("");
  // Al menos un carácter de cada grupo elegido, en posiciones aleatorias.
  const chars = groups.map((g) => g[rand(g.length)]);
  while (chars.length < length) chars.push(all[rand(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

/** Bits de entropía aproximados de una contraseña generada. */
export function passwordBits(o: PasswordOptions): number {
  const size = (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => o[k])
    .reduce((n, k) => n + (o.avoidSimilar ? SETS[k].replace(SIMILAR, "") : SETS[k]).length, 0);
  return Math.round(o.length * Math.log2(Math.max(size, 26)));
}

// Palabras sencillas, sin tildes ni eñes, fáciles de escribir en cualquier teclado.
export const WORDS = (
  "abeja abrigo aceite acero agua aguila ajo alamo alba alce aldea alma almeja ancla angel anillo apio arbol arco arena armario arroz asno atlas aula avena " +
  "azul bahia baile balcon balon banco barco barro bebida bello berro bicho bisonte boca bolsa bombilla bosque bota botella brisa broma bruja buho burro " +
  "cabra cactus cadena cafe caja calle cama camino campo canoa cantar capa cara carta casa castillo cebolla cena cereza cielo cine circo ciruela ciudad " +
  "clavo cobre cocina codo cohete colina collar cometa conejo copa coral corazon cordero correo cosecha cuadro cubo cuerda cueva dado delfin diente disco " +
  "domingo dragon ducha duna eco elefante enero escoba espejo estrella faro fiesta flauta flor foca fresa fruta fuego fuente galleta gallo garaje gato " +
  "gigante girasol globo gorila gorra granja grillo guitarra hada helado hierba hielo higo hoja hormiga huerto hueso huevo idea iglu isla jabon jardin " +
  "jirafa joya juego julio jungla koala lago lapiz largo laurel leche lechuga leon libro lima limon lince llave lluvia lobo loro luna madera maleta mango " +
  "mapa mar marea martes mesa miel mochila molino mono montana mosca motor museo nave nido niebla noche nube nuez ola olivo oro oso otono oveja pajaro " +
  "palma pan panda papel parque pasta patata pato pera perro piano piedra pino pirata planeta playa pluma polen pollo puente puerta pulpo queso radio " +
  "rana rayo reloj remo rio roca rosa rubi rueda sal salmon selva semilla silla sirena sol sombra sopa taza tejado tigre tiza tomate tormenta toro " +
  "tortuga tren trigo trompeta tulipan uva vaca valle vela ventana verano viento violin volcan yate yogur zapato zorro"
).split(" ");

export function passphrase(words: number, sep = "-", rand: RandomInt = cryptoInt, addNumber = true): string {
  const n = Math.min(12, Math.max(3, Math.round(words)));
  const list = Array.from({ length: n }, () => WORDS[rand(WORDS.length)]);
  const i = rand(n);
  list[i] = list[i][0].toUpperCase() + list[i].slice(1);
  if (addNumber) list[rand(n)] += String(rand(100));
  return list.join(sep);
}

export const passphraseBits = (words: number) => Math.round(words * Math.log2(WORDS.length) + Math.log2(100));

export function strengthLabel(bits: number): { label: string; level: 0 | 1 | 2 | 3 } {
  if (bits < 45) return { label: "Débil", level: 0 };
  if (bits < 64) return { label: "Aceptable", level: 1 };
  if (bits < 90) return { label: "Fuerte", level: 2 };
  return { label: "Muy fuerte", level: 3 };
}
