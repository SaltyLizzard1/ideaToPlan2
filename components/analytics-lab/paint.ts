// Paints the display's flat artwork (aluminium rim, bezel, window chrome and the
// dashboard illustration) into canvases, using the approved stylesheet's values.
// Every length is in CSS pixels; `k` is the texture scale.

import { clamp, type Geo } from "./timeline";

const FONT = '"Outfit Variable", Outfit, Inter, system-ui, sans-serif';
type Ctx = CanvasRenderingContext2D;
type Stop = [number, string];

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext("2d")!];
}
/** CSS linear-gradient(deg) over a box. */
function grad(ctx: Ctx, x: number, y: number, w: number, h: number, deg: number, stops: Stop[]) {
  const a = (deg * Math.PI) / 180;
  const dx = Math.sin(a), dy = -Math.cos(a);
  const len = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  const g = ctx.createLinearGradient(x + w / 2 - dx * len, y + h / 2 - dy * len, x + w / 2 + dx * len, y + h / 2 + dy * len);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function round(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function ring(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, Math.max(0, r - 0.5));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** The approved SVG drawing, at rest. Text is drawn separately because an SVG image cannot use the page's fonts. */
async function screenArt(svg: SVGSVGElement, pw: number, ph: number): Promise<HTMLCanvasElement> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll("[class],[style]").forEach((e) => { e.removeAttribute("class"); e.removeAttribute("style"); });
  const texts = [...copy.querySelectorAll("text")];
  texts.forEach((t) => t.remove());
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(Math.round(pw)));
  copy.setAttribute("height", String(Math.round(ph)));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
  const img = new Image();
  img.src = url;
  await img.decode();
  const [raw, r] = canvas(pw, ph);
  r.drawImage(img, 0, 0, raw.width, raw.height);
  URL.revokeObjectURL(url);
  r.setTransform(raw.width / 1280, 0, 0, raw.height / 800, 0, 0);
  for (const t of texts) {
    const at = (n: string, or: string) => t.getAttribute(n) ?? or;
    r.font = `${at("font-weight", "500")} ${at("font-size", "14")}px ${FONT}`;
    r.fillStyle = at("fill", "#F4F5F7");
    r.globalAlpha = Number(at("fill-opacity", "1"));
    r.textAlign = at("text-anchor", "start") === "middle" ? "center" : at("text-anchor", "start") === "end" ? "right" : "left";
    r.fillText(t.textContent ?? "", Number(at("x", "0")), Number(at("y", "0")));
  }
  // filter: saturate(1.25) brightness(1.12)
  const [out, o] = canvas(pw, ph);
  if (typeof o.filter === "string") {
    o.filter = "saturate(1.25) brightness(1.12)";
    o.drawImage(raw, 0, 0);
  } else {
    const px = r.getImageData(0, 0, raw.width, raw.height);
    const a = px.data;
    for (let i = 0; i < a.length; i += 4) {
      const g = 0.213 * a[i] + 0.715 * a[i + 1] + 0.072 * a[i + 2];
      for (let j = 0; j < 3; j++) a[i + j] = (g + (a[i + j] - g) * 1.25) * 1.12;
    }
    o.putImageData(px, 0, 0);
  }
  return out;
}

export async function paintFront(geo: Geo, svg: SVGSVGElement, width: number): Promise<HTMLCanvasElement> {
  const k = width / geo.cw;
  const vw = geo.vw / 100;
  await Promise.all([document.fonts.load(`500 16px ${FONT}`), document.fonts.load(`600 16px ${FONT}`)]).catch(() => []);
  const art = await screenArt(svg, geo.screen.w * k, geo.screen.h * k);
  const [c, ctx] = canvas(width, geo.H * k);
  ctx.setTransform(k, 0, 0, k, 0, 0);

  // Aluminium rim
  const R = clamp(1.25 * vw, 12, 22);
  round(ctx, 0, 0, geo.cw, geo.H, R, grad(ctx, 0, 0, geo.cw, geo.H, 135, [[0, "#e6eaf0"], [0.14, "#9aa4b3"], [0.46, "#4d5666"], [0.72, "#7c8696"], [1, "#dfe4eb"]]));
  ring(ctx, 0, 0, geo.cw, geo.H, R, "rgba(255,255,255,0.4)");
  // Bezel and camera
  const b = geo.bezel;
  const rb = clamp(vw, 9, 18);
  round(ctx, b.x, b.y, b.w, b.h, rb, grad(ctx, b.x, b.y, b.w, b.h, 180, [[0, "#07090e"], [1, "#030508"]]));
  ring(ctx, b.x, b.y, b.w, b.h, rb, "rgba(255,255,255,0.05)");
  const cr = (0.0055 * b.w) / 2;
  const cx = b.x + b.w / 2, cy = b.y + 0.0145 * b.h + cr;
  const cg = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.3, 0, cx - cr * 0.3, cy - cr * 0.3, cr * 1.8);
  cg.addColorStop(0, "#4b6288"); cg.addColorStop(0.45, "#121a28"); cg.addColorStop(0.7, "#04060a");
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.fillStyle = cg; ctx.fill();

  // Window
  const w = geo.win;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 3); ctx.clip();
  ctx.fillStyle = grad(ctx, w.x, w.y, w.w, w.h, 165, [[0, "#0f2140"], [0.7, "#081429"], [1, "#081429"]]);
  ctx.fillRect(w.x, w.y, w.w, w.h);
  const bx = w.x + 1, by = w.y + 1, bw = w.w - 2;
  ctx.fillStyle = "rgba(5,12,26,0.8)"; ctx.fillRect(bx, by, bw, geo.bar);
  ctx.fillStyle = "rgba(140,215,255,0.1)"; ctx.fillRect(bx, by + geo.bar - 1, bw, 1);
  const pad = clamp(vw, 10, 16), dot = clamp(0.62 * vw, 6, 11), gap = clamp(0.4 * vw, 4, 7), mid = by + (geo.bar - 1) / 2;
  ["#ff5f57", "#febc2e", "#28c840"].forEach((f, i) => { ctx.beginPath(); ctx.arc(bx + pad + dot / 2 + i * (dot + gap), mid, dot / 2, 0, 7); ctx.fillStyle = f; ctx.fill(); });
  ctx.textBaseline = "middle";
  const tagSize = clamp(0.62 * vw, 7, 10.5);
  ctx.font = `400 ${tagSize}px ${FONT}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${tagSize * 0.16}px`;
  const tagW = ctx.measureText("PLACEHOLDER").width;
  ctx.fillStyle = "#e8d3a3"; ctx.textAlign = "left";
  ctx.fillText("PLACEHOLDER", bx + bw - pad - tagW, mid);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.font = `400 ${clamp(0.72 * vw, 8, 12)}px ${FONT}`;
  ctx.fillStyle = "rgba(233,237,243,0.45)"; ctx.textAlign = "center";
  const a0 = bx + pad + 3 * dot + 2 * gap + 12, a1 = bx + bw - pad - tagW - 12;
  ctx.fillText("analytics / overview", (a0 + a1) / 2, mid);

  // Screen and its "temporary illustration" note
  const s = geo.screen;
  ctx.drawImage(art, s.x, s.y, s.w, s.h);
  const ns = clamp(0.7 * vw, 8, 11.5);
  ctx.font = `400 ${ns}px ${FONT}`; ctx.textAlign = "left";
  const label = "Temporary illustration · recording pending";
  const nw = ctx.measureText(label).width + 16, nh = ns * 1.5 + 8;
  const nx = s.x + 0.012 * s.w, ny = s.y + s.h * 0.98 - nh;
  round(ctx, nx, ny, nw, nh, 5, "rgba(4,10,22,0.78)");
  ring(ctx, nx, ny, nw, nh, 5, "rgba(232,211,163,0.5)");
  ctx.fillStyle = "rgba(233,237,243,0.75)"; ctx.fillText(label, nx + 8, ny + nh / 2 + 0.5);

  // Sheen and the lit lower and right edges
  ctx.fillStyle = grad(ctx, w.x, w.y, w.w, w.h, 115, [[0, "rgba(255,255,255,0.08)"], [0.28, "rgba(255,255,255,0)"], [0.7, "rgba(120,210,255,0)"], [1, "rgba(120,210,255,0.06)"]]);
  ctx.fillRect(w.x, w.y, w.w, w.h);
  const glowBar = (x: number, y: number, ww: number, hh: number, deg: number, stops: Stop[], blur: number) => {
    ctx.save();
    // Only the soft shadow: the shape that casts it is drawn outside the canvas.
    ctx.shadowColor = "rgba(60,200,245,0.6)"; ctx.shadowBlur = blur * k; ctx.shadowOffsetX = 5000 * k;
    ctx.fillStyle = "#000"; ctx.fillRect(x - 3 - 5000, y - 3, ww + 6, hh + 6);
    ctx.restore();
    ctx.fillStyle = grad(ctx, x, y, ww, hh, deg, stops); ctx.fillRect(x, y, ww, hh);
  };
  glowBar(w.x + w.w * 0.04, w.y + w.h - 3, w.w * 0.92, 2, 90, [[0, "rgba(191,240,255,0)"], [0.3, "#bff0ff"], [0.55, "#fff"], [0.75, "#bff0ff"], [1, "rgba(191,240,255,0)"]], 16);
  glowBar(w.x + w.w - 3, w.y + w.h * 0.05, 2, w.h * 0.9, 180, [[0, "rgba(191,240,255,0)"], [0.35, "#bff0ff"], [0.6, "#fff"], [1, "rgba(255,255,255,0)"]], 14);
  ctx.restore();
  ring(ctx, 0, 0, geo.cw, geo.H, clamp(1.1 * vw, 10, 18), "rgba(170,230,255,0.6)");
  return c;
}

/** Soft drop shadow or blue halo around the display. `m` is the margin around it. */
export function paintGlow(geo: Geo, m: number, layers: { color: string; blur: number; spread: number; x: number; y: number }[]): HTMLCanvasElement {
  const k = 0.3;
  const W = geo.cw + 2 * m, H = geo.H + 2 * m;
  const [c, ctx] = canvas(W * k, H * k);
  for (const g of layers) {
    ctx.save();
    ctx.shadowColor = g.color; ctx.shadowBlur = g.blur * k;
    ctx.shadowOffsetX = 5000 + g.x * k; ctx.shadowOffsetY = g.y * k;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.roundRect((m - g.spread) * k - 5000, (m - g.spread) * k, (geo.cw + 2 * g.spread) * k, (geo.H + 2 * g.spread) * k, 5);
    ctx.fill();
    ctx.restore();
  }
  return c;
}

export function paintLabel(geo: Geo, text: string, k: number) {
  const size = geo.u * 17;
  const [c, ctx] = canvas(1, 1);
  ctx.font = `400 ${size}px ${FONT}`;
  const w = Math.ceil(ctx.measureText(text).width) + 2, h = Math.ceil(size * 1.5);
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  ctx.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
  ctx.font = `400 ${size}px ${FONT}`; ctx.fillStyle = "#E8D3A3"; ctx.textBaseline = "middle";
  ctx.fillText(text, 1, h / 2);
  return { canvas: c, w, h };
}
