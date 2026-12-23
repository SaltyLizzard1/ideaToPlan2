/** Kept apart from webgl.ts so asking does not download Three.js. */
export function gpuName(): string {
  try {
    const g = document.createElement("canvas").getContext("webgl2");
    const e = g?.getExtension("WEBGL_debug_renderer_info");
    const n = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : "no WebGL";
    g?.getExtension("WEBGL_lose_context")?.loseContext();
    return n;
  } catch {
    return "unknown";
  }
}
/** False when WebGL is missing or would run on the processor, where CSS is the better choice. */
export function webglUsable(force: boolean): boolean {
  const n = gpuName();
  if (n === "no WebGL" || n === "unknown") return false;
  return force || !/swiftshader|llvmpipe|software|basic render/i.test(n);
}
