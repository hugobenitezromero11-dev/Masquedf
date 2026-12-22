/** ¿Hay WebGL con tarjeta gráfica? Sin ella, el 3D iría a tirones y gastaría batería: mejor una imagen. */
export function fast3D(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Algunos navegadores no avisan de que están dibujando con el procesador: se mira el nombre.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}
