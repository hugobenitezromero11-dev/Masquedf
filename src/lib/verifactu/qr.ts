import QRCode from "qrcode";

/** Matriz del QR (nivel de corrección M, ISO/IEC 18004). */
export function qrMatrix(text: string): boolean[][] {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => Boolean(qr.modules.get(y, x))));
}

/** El QR como SVG (con margen de 2 módulos). */
export function qrSvg(text: string): string {
  const m = qrMatrix(text);
  const n = m.length + 4;
  let d = "";
  m.forEach((row, y) => row.forEach((on, x) => (d += on ? `M${x + 2} ${y + 2}h1v1h-1z` : "")));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
