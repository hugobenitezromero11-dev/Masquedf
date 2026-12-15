/** Codificación MP3 en el navegador (LAME vía @breezystack/lamejs, cargado bajo demanda). */

function to16(f: Float32Array): Int16Array {
  const out = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    const s = Math.max(-1, Math.min(1, f[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

/**
 * Codifica uno o dos canales PCM (Float32, -1..1) a MP3. Cede el hilo cada
 * cierto tiempo para que la página no se congele y avisa del progreso.
 */
export async function encodeMp3(
  channels: Float32Array[],
  sampleRate: number,
  kbps: 96 | 128 | 192 | 256 | 320 = 192,
  onProgress?: (p: number) => void,
): Promise<Blob> {
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const stereo = channels.length > 1;
  const enc = new Mp3Encoder(stereo ? 2 : 1, sampleRate, kbps);
  const left = to16(channels[0]);
  const right = stereo ? to16(channels[1]) : undefined;
  const parts: BlobPart[] = [];
  const BLOCK = 1152 * 20;
  let last = performance.now();
  for (let i = 0; i < left.length; i += BLOCK) {
    const l = left.subarray(i, i + BLOCK);
    const buf = right ? enc.encodeBuffer(l, right.subarray(i, i + BLOCK)) : enc.encodeBuffer(l);
    if (buf.length) parts.push(new Uint8Array(buf));
    if (performance.now() - last > 30) {
      onProgress?.(i / left.length);
      await new Promise((r) => setTimeout(r, 0));
      last = performance.now();
    }
  }
  const end = enc.flush();
  if (end.length) parts.push(new Uint8Array(end));
  onProgress?.(1);
  return new Blob(parts, { type: "audio/mpeg" });
}

/** MP3 admite estas frecuencias; el resto se remuestrea a 44,1 kHz. */
export const MP3_RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];
