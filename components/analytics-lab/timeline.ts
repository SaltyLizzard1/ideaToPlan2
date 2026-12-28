// Shared by every renderer in the comparison: layout, pose, camera and timing.
// Values are copied from the approved exhibit (components/exhibit3d/Exhibit3D.tsx),
// which stays untouched. Nothing here depends on React, CSS or Three.js.

export const HOLD_MS = 7600;
/** One display has to leave and come back: twice the approved 2.6 s move. */
export const AWAY_MS = 5200;
export const CYCLE_MS = HOLD_MS + AWAY_MS;
export const DRIFT = 0.065;
export const PERSPECTIVE = { desktop: 1500, mobile: 900, ox: 0.52, oy: 0.44 };

type Path = { px: number; py: number; cw: number; x: number[]; y: number[]; z: number[]; ry: number[]; rx: number[]; rz: number[]; sc: number[]; op: number[] };
const DESKTOP: Path = {
  px: 0.505, py: 0.565, cw: 0.44,
  x: [-0.88, -0.42, 0, 0.43, 0.82], y: [0.15, 0.08, 0, -0.11, -0.2], z: [-80, -20, 0, -300, -600],
  ry: [30, 26, 13, 17, 19], rx: [4, 4, 4, 3, 2], rz: [-7, -7, -7.5, -6, -5], sc: [1, 1, 1, 0.86, 0.8], op: [0, 1, 1, 1, 0],
};
const MOBILE: Path = {
  px: 0.5, py: 0.5, cw: 0.8,
  x: [-1.3, -0.66, 0, 0.64, 1.3], y: [0.14, 0.08, 0, -0.08, -0.14], z: [-200, -60, 0, -220, -400],
  ry: [24, 20, 10, 14, 16], rx: [3, 3, 3, 3, 3], rz: [-5, -5, -5, -4, -4], sc: [1, 1, 1, 0.95, 0.9], op: [0, 1, 1, 1, 0],
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const sample = (arr: number[], o: number) => {
  const c = clamp(o, -2, 2) + 2;
  const i = Math.min(3, Math.floor(c));
  return arr[i] + (arr[i + 1] - arr[i]) * (c - i);
};

/* ───── Layout: the display's box model in CSS pixels ───── */

export type Geo = {
  w: number; h: number; vw: number; mobile: boolean; path: Path;
  /** slide centre and display width */
  px: number; py: number; cw: number; H: number; cy: number;
  /** perspective distance and origin */
  d: number; ox: number; oy: number;
  pad: number; bezel: { x: number; y: number; w: number; h: number }; win: { x: number; y: number; w: number; h: number };
  bar: number; screen: { x: number; y: number; w: number; h: number }; u: number; D: number;
};

export function layoutGeo(w: number, h: number, vw: number, titleBar?: number): Geo {
  const mobile = w < 900;
  const path = mobile ? MOBILE : DESKTOP;
  const shift = mobile ? 0 : clamp((1.78 - w / h) * 0.18, 0, 0.035);
  const cw = path.cw * w;
  const pad = 0.0045 * cw;
  const w1 = cw - 2 * pad;
  const w2 = w1 * (1 - 0.024);
  const bar = titleBar ?? clamp(0.023 * vw, 22, 38);
  const sw = w2 - 2;
  const sh = sw * 0.625;
  const winH = bar + sh + 2;
  const bezelH = winH + 0.0355 * w1;
  const H = bezelH + 2 * pad;
  const win = { x: pad + 0.012 * w1, y: pad + 0.021 * w1, w: w2, h: winH };
  const px = (path.px - shift) * w;
  const py = path.py * h;
  return {
    w, h, vw, mobile, path, px, py, cw, H, cy: py - 0.33 * cw + H / 2,
    d: mobile ? PERSPECTIVE.mobile : PERSPECTIVE.desktop, ox: PERSPECTIVE.ox * w, oy: PERSPECTIVE.oy * h,
    pad, bezel: { x: pad, y: pad, w: w1, h: bezelH }, win, bar,
    screen: { x: win.x + 1, y: win.y + 1 + bar, w: sw, h: sh }, u: sw / 1280, D: 0.017 * cw,
  };
}

/* ───── Pose ───── */

export type Pose = { x: number; y: number; z: number; ry: number; rx: number; rz: number; sc: number; op: number };
export type Frame = { o: number; bo: number; yaw: number; pitch: number };

export function poseOf(geo: Geo, f: Frame): Pose {
  const { path, w } = geo;
  const front = clamp(1 - Math.abs(f.o) * 2.2);
  return {
    x: sample(path.x, f.o) * w, y: sample(path.y, f.o) * w, z: sample(path.z, f.o),
    ry: sample(path.ry, f.o) + f.yaw * front, rx: sample(path.rx, f.o) + f.pitch * front, rz: sample(path.rz, f.o),
    sc: sample(path.sc, f.o), op: Math.abs(f.o) >= 2 ? 0 : sample(path.op, f.o),
  };
}
export const cssTransform = (p: Pose) =>
  `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, ${p.z.toFixed(1)}px) rotateY(${p.ry.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg) scale(${p.sc.toFixed(4)})`;

/** Where a point of the display (measured from its centre, y down) lands on the stage. */
export function project(geo: Geo, p: Pose, lx: number, ly: number): [number, number] {
  const r = Math.PI / 180;
  const [cz, sz, cx, sx, cy, sy] = [Math.cos(p.rz * r), Math.sin(p.rz * r), Math.cos(p.rx * r), Math.sin(p.rx * r), Math.cos(p.ry * r), Math.sin(p.ry * r)];
  const x0 = lx * p.sc, y0 = ly * p.sc;
  const x1 = x0 * cz - y0 * sz, y1 = x0 * sz + y0 * cz;
  const y2 = y1 * cx, z2 = y1 * sx;
  const x3 = x1 * cy + z2 * sy, z3 = -x1 * sy + z2 * cy;
  const X = geo.px + p.x + x3 - geo.ox, Y = geo.cy + p.y + y2 - geo.oy, k = geo.d / (geo.d - (p.z + z3));
  return [geo.ox + X * k, geo.oy + Y * k];
}

/* ───── Timing: arrive, reveal, hold, retract, leave ───── */

const envelope = (ph: number) => smooth(0.07, 0.25, ph) * (1 - smooth(0.8, 0.95, ph));

function offsetAt(t: number): number {
  if (t < HOLD_MS) return DRIFT - (2 * DRIFT * t) / HOLD_MS;
  const w = (t - HOLD_MS) / AWAY_MS, w2 = w * w, w3 = w2 * w;
  const m = ((2 * DRIFT) / HOLD_MS) * AWAY_MS;
  const p = (2 * w3 - 3 * w2 + 1) * DRIFT + (w3 - 2 * w2 + w) * m + (-2 * w3 + 3 * w2) * (4 - DRIFT) + (w3 - w2) * m;
  return p <= 2 ? -p : 4 - p;
}

/** `pin` holds the clock at one moment, for comparing stills (?at=ms). */
export type Input = { pin?: number; playing: boolean; hovered: boolean; px: number; py: number };

export class Timeline {
  t = 0;
  frame: Frame = { o: 0, bo: 0, yaw: 0, pitch: 0 };
  constructor(private still = false) {
    if (!still) this.frame.o = DRIFT;
  }
  restart() {
    this.t = HOLD_MS + AWAY_MS * 0.5;
  }
  /** Advances the clock. Returns false when nothing changed, so renderers can skip the frame. */
  tick(dt: number, input: Input): boolean {
    if (this.still) return false;
    const f = this.frame;
    const before = `${f.o.toFixed(5)}|${f.bo.toFixed(4)}|${f.yaw.toFixed(3)}|${f.pitch.toFixed(3)}`;
    // Paused or hovered: finish arriving, then rest inside the fully extended part of the hold.
    const ph = this.t / HOLD_MS;
    if (input.pin !== undefined) this.t = input.pin;
    else if (input.playing && !input.hovered) this.t = (this.t + dt) % CYCLE_MS;
    else if (ph > 0.8 && ph < 1) this.t = Math.max(0.8 * HOLD_MS, this.t - dt);
    else if (ph >= 1) this.t = (this.t + dt) % CYCLE_MS;
    else if (ph < 0.25) this.t = Math.min(0.25 * HOLD_MS, this.t + dt);
    f.o = offsetAt(this.t);
    f.bo = this.t < HOLD_MS ? envelope(this.t / HOLD_MS) : 0;
    const k = 1 - Math.exp(-dt / 320);
    const near = (v: number, to: number) => (Math.abs(to - v) < 0.002 ? to : v + (to - v) * k);
    f.yaw = near(f.yaw, input.hovered ? input.px * -14 : 0);
    f.pitch = near(f.pitch, input.hovered ? input.py * 8 : 0);
    return before !== `${f.o.toFixed(5)}|${f.bo.toFixed(4)}|${f.yaw.toFixed(3)}|${f.pitch.toFixed(3)}`;
  }
}

/* ───── Renderer contract ───── */

export type Renderer = "css" | "css-optimized" | "webgl";
export type Draw = (frame: Frame, geo: Geo) => void;

/** Filled in while running, read by the benchmark. */
export const labStats = { workMs: 0, frames: 0, gpuMs: [] as number[], textureMB: 0, drawCalls: 0, fallback: "" };

/** Extra canvas above and below the stage, so the reflection is not cut off. */
export const canvasPad = (geo: Geo) => (geo.mobile ? { top: 30, bottom: Math.round(geo.cw * 0.4) } : { top: 0, bottom: 0 });
