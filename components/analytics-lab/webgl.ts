// The Analytics display in Three.js: procedural geometry only, no model files.
//
// World units are CSS pixels and the camera reproduces CSS `perspective` and
// `perspective-origin`, so it lands on the same pixels as the CSS display.
// Colours pass straight through (no lighting or tone mapping): the approved look
// is a set of gradients, and this keeps them identical.

import {
  BufferGeometry, CanvasTexture, ColorManagement, CustomBlending, Float32BufferAttribute, FrontSide, Group, InstancedMesh, LinearFilter,
  LinearMipmapLinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer, type Texture,
} from "three";
import { ANALYTICS_BAR_BASE, ANALYTICS_BAR_COUNT, analyticsBar } from "@/components/coverflow/AppScreens";
import { paintFront, paintGlow, paintLabel } from "./paint";
import { canvasPad, clamp, labStats, poseOf, type Draw, type Geo } from "./timeline";

ColorManagement.enabled = false;

const rgba = (hex: string, a = 1) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255, a];
type P = [number, number, number];
type C = number[];

/** Collects quads with a colour and texture coordinate on every corner. */
class Quads {
  pos: number[] = []; col: number[] = []; uv: number[] = []; idx: number[] = [];
  /** Corners counter-clockwise as seen from outside. */
  add(p: [P, P, P, P], c: [C, C, C, C], uv: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const n = this.pos.length / 3;
    p.forEach((v, i) => { this.pos.push(...v); this.col.push(...c[i]); this.uv.push(...uv[i]); });
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return this;
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.pos, 3));
    g.setAttribute("color", new Float32BufferAttribute(this.col, 4));
    g.setAttribute("uv", new Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    return g;
  }
}

const VERT = `
attribute vec4 color; varying vec4 vC; varying vec2 vUv;
void main(){ vC=color; vUv=uv; vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*modelViewMatrix*p; }`;
const FRAG = `
precision highp float; varying vec4 vC; varying vec2 vUv; uniform float uA;
#ifdef TEX
uniform sampler2D map;
#endif
void main(){
#ifdef TEX
vec4 t=texture2D(map,vUv)*vC.a;
#else
vec4 t=vec4(vC.rgb*vC.a,vC.a);
#endif
gl_FragColor=t*uA; }`;

function material(map: Texture | null, solid = false) {
  return new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, defines: map ? { TEX: "" } : {}, uniforms: { uA: { value: 1 }, ...(map ? { map: { value: map } } : {}) },
    transparent: true, depthTest: solid, depthWrite: solid, side: FrontSide,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  });
}

export type GlHandle = { draw: Draw; resize: (geo: Geo) => Promise<void>; dispose: () => void };

export async function createScene(canvas: HTMLCanvasElement, svg: () => SVGSVGElement | null, first: Geo, onLost: () => void): Promise<GlHandle> {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
  gl.outputColorSpace = LinearSRGBColorSpace;
  gl.setClearColor(0, 0);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); });

  const scene = new Scene();
  const camera = new PerspectiveCamera();
  camera.matrixAutoUpdate = false;
  const root = new Group();
  root.matrixAutoUpdate = false;
  scene.add(root);

  let bin: { dispose: () => void }[] = [];
  let bars: InstancedMesh | null = null;
  let specs: { x: number; y: number; w: number; h: number; dz: number; lag: number }[] = [];
  let shade: ShaderMaterial, label: ShaderMaterial, lightL: ShaderMaterial, lightR: ShaderMaterial;
  let glows: ShaderMaterial[] = [];
  let all: ShaderMaterial[] = [];
  let builtFor = "";

  // Optional GPU timing, where the browser exposes it.
  const ctx = gl.getContext() as WebGL2RenderingContext;
  const timer = ctx.getExtension("EXT_disjoint_timer_query_webgl2");
  let query: WebGLQuery | null = null;
  let waiting = false;

  function texture(c: HTMLCanvasElement, mip: boolean) {
    const t = new CanvasTexture(c);
    t.colorSpace = NoColorSpace;
    t.premultiplyAlpha = true;
    t.generateMipmaps = mip;
    t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter;
    t.anisotropy = mip ? Math.min(8, gl.capabilities.getMaxAnisotropy()) : 1;
    labStats.textureMB += (c.width * c.height * 4 * (mip ? 1.33 : 1)) / 1048576;
    bin.push(t);
    return t;
  }
  let order = 0;
  function mesh(q: Quads, m: ShaderMaterial) {
    const g = q.build();
    const o = new Mesh(g, m);
    o.renderOrder = order++;
    o.frustumCulled = false;
    root.add(o);
    bin.push(g, m);
    all.push(m);
    return m;
  }

  async function build(geo: Geo) {
    const source = svg();
    if (!source) throw new Error("screen artwork is not in the page");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const front = await paintFront(geo, source, Math.round(clamp(geo.cw * dpr * 1.4, 1024, 2048)));
    bin.forEach((b) => b.dispose());
    root.clear();
    bin = []; all = []; order = 0; labStats.textureMB = 0;

    const L = -geo.cw / 2, R = geo.cw / 2, T = geo.H / 2, B = -geo.H / 2, D = geo.D;
    const W: C = [1, 1, 1, 1];
    const rect = (l: number, r: number, b: number, t: number, z = 0): [P, P, P, P] => [[l, b, z], [r, b, z], [r, t, z], [l, t, z]];
    const flat = (c: C): [C, C, C, C] => [c, c, c, c];

    // Drop shadow, reflection, halo: the same stacking as the CSS version.
    const m = 170;
    const glow = (layers: Parameters<typeof paintGlow>[2]) => mesh(new Quads().add(rect(L - m, R + m, B - m, T + m), flat(W)), material(texture(paintGlow(geo, m, layers), false)));
    glow([{ color: "rgba(0,0,0,0.9)", blur: 80, spread: -30, x: 0, y: 40 }]);
    const map = texture(front, true);
    const fade = (a: number): C => [1, 1, 1, a];
    // below 8px, mask from transparent at 60% to 26% at the edge
    const top = B - 8, bottom = B - 8 - geo.H * 0.4;
    glows = [mesh(new Quads().add(rect(L, R, bottom, top), [fade(0), fade(0), fade(0.26), fade(0.26)], [[0, 0.4], [1, 0.4], [1, 0], [0, 0]]), material(map))];
    glows.push(glow([{ color: "rgba(60,200,245,0.6)", blur: 60, spread: -10, x: 18, y: 10 }, { color: "rgba(60,200,245,0.6)", blur: 90, spread: 4, x: 0, y: 0 }]));

    // Thickness: four aluminium sides behind the screen plane.
    const i = 0.008;
    const x0 = L + i * geo.cw, x1 = R - i * geo.cw, y0 = B + i * geo.H, y1 = T - i * geo.H;
    const side = (at: (d: number, end: 0 | 1) => P, stops: [number, string][], flip: boolean) => {
      const q = new Quads();
      for (let s = 0; s < stops.length - 1; s++) {
        const [d0, c0] = stops[s], [d1, c1] = stops[s + 1];
        const p: [P, P, P, P] = [at(d0 * D, 0), at(d1 * D, 0), at(d1 * D, 1), at(d0 * D, 1)];
        const c: [C, C, C, C] = [rgba(c0), rgba(c1), rgba(c1), rgba(c0)];
        if (flip) { p.reverse(); c.reverse(); }
        q.add(p, c);
      }
      return q;
    };
    // depth runs from the hinge at the screen plane (0) to the back (1)
    const left = (d: number, e: 0 | 1): P => [L, e ? y1 : y0, -d];
    const right = (d: number, e: 0 | 1): P => [R, e ? y1 : y0, -d];
    const up = (d: number, e: 0 | 1): P => [e ? x1 : x0, T, -d];
    const down = (d: number, e: 0 | 1): P => [e ? x1 : x0, B, -d];
    const M = () => material(null);
    mesh(side(left, [[0, "#6c7584"], [0.55, "#d9dee6"], [1, "#8a93a2"]], true), M());
    mesh(side(right, [[0, "#8a93a2"], [0.45, "#d9dee6"], [1, "#6c7584"]], false), M());
    mesh(side(up, [[0, "#8a93a2"], [0.45, "#e2e6ec"], [1, "#6c7584"]], true), M());
    mesh(side(down, [[0, "#4a5262"], [0.5, "#8a93a2"], [1, "#3b4250"]], false), M());
    const sheen = (at: (d: number, e: 0 | 1) => P, atHinge: number, atBack: number, flip: boolean) => {
      const p: [P, P, P, P] = [at(0, 0), at(D, 0), at(D, 1), at(0, 1)];
      const h = rgba("#a0e6ff", atHinge), k = rgba("#a0e6ff", atBack);
      const c: [C, C, C, C] = [h, k, k, h];
      if (flip) { p.reverse(); c.reverse(); }
      return mesh(new Quads().add(p, c), M());
    };
    lightL = sheen(left, 0.8, 0, true);
    lightR = sheen(right, 0, 0.8, false);
    sheen(up, 0, 0.8 * 0.55, true);
    sheen(down, 0.8 * 0.15, 0, false);

    mesh(new Quads().add(rect(L, R, B, T), flat(W)), material(map));

    // Breakout: dim the chart panel, then the bars.
    const sx = (v: number) => L + geo.screen.x + v * geo.u;
    const sy = (v: number) => T - geo.screen.y - v * geo.u;
    shade = mesh(new Quads().add(rect(sx(284), sx(924), sy(440), sy(110), 0.5), flat(rgba("#02060f", 0.62 * 0.85))), M());

    // One unit bar: x and y from its lower left corner, z from the screen outward.
    const q = new Quads();
    const c = rgba;
    q.add([[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [c("#2868d8"), c("#3ba8e8"), c("#3ba8e8"), c("#2868d8")]);
    q.add([[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [c("#2f6bff"), c("#1e3ca0"), c("#1e3ca0"), c("#2f6bff")]);
    q.add([[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [c("#b0ecff"), c("#b0ecff"), c("#4ad4ff"), c("#4ad4ff")]);
    q.add([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [c("#1e3ca0"), c("#1e3ca0"), c("#2f6bff"), c("#2f6bff")]);
    q.add([[0, 0, 1], [1, 0, 1], [1, 0.2, 1], [0, 0.2, 1]], flat(c("#2f6bff")));
    q.add([[0, 0.2, 1], [1, 0.2, 1], [1, 1, 1], [0, 1, 1]], [c("#2f6bff"), c("#2f6bff"), c("#3cc8f5"), c("#3cc8f5")]);
    const columns = Array.from({ length: ANALYTICS_BAR_COUNT }, (_, n) => n).filter((n) => n % 2 === 0);
    specs = columns.map((n, k) => {
      const b = analyticsBar(n);
      return { x: sx(b.x), y: sy(ANALYTICS_BAR_BASE), w: b.w * geo.u, h: b.h * geo.u, dz: (25 + b.h) * geo.u, lag: (k / columns.length) * 0.45 };
    });
    const g = q.build(), bm = material(null, true);
    bars = new InstancedMesh(g, bm, specs.length);
    bars.frustumCulled = false;
    bars.renderOrder = order++;
    root.add(bars);
    bin.push(g, bm, bars);
    all.push(bm);

    const t = paintLabel(geo, "Synthetic demonstration data", dpr * 1.5);
    const lr = L + geo.screen.x + geo.screen.w * 0.94, lt = T - geo.screen.y - geo.screen.h * 0.13;
    label = mesh(new Quads().add(rect(lr - t.w, lr, lt - t.h, lt), flat(W)), material(texture(t.canvas, true)));
  }

  function view(geo: Geo) {
    const p = canvasPad(geo);
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.setSize(geo.w, geo.h + p.top + p.bottom, false);
    canvas.style.width = `${geo.w}px`;
    canvas.style.height = `${geo.h + p.top + p.bottom}px`;
    canvas.style.top = `${-p.top}px`;
    // The eye sits at the perspective origin, `d` in front of the page.
    const near = 100, far = geo.d + 4000, s = near / geo.d;
    camera.projectionMatrix.makePerspective(-geo.ox * s, (geo.w - geo.ox) * s, (geo.oy + p.top) * s, -(geo.h + p.bottom - geo.oy) * s, near, far);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.matrixWorld.makeTranslation(0, 0, geo.d);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    camera.matrixWorldAutoUpdate = false;
  }

  const A = new Matrix4(), S = new Matrix4();
  const rad = Math.PI / 180;
  const draw: Draw = (f, geo) => {
    const p = poseOf(geo, f);
    // CSS runs y downward: flipping y keeps rotateY and negates rotateX and rotateZ.
    root.matrix.makeTranslation(geo.px + p.x - geo.ox, -(geo.cy + p.y - geo.oy), p.z)
      .multiply(A.makeRotationY(p.ry * rad)).multiply(A.makeRotationX(-p.rx * rad)).multiply(A.makeRotationZ(-p.rz * rad)).multiply(A.makeScale(p.sc, p.sc, 1));
    root.matrixWorldNeedsUpdate = true;
    root.visible = p.op > 0;
    for (const m of all) m.uniforms.uA.value = p.op;
    const lit = 0.22 + 0.78 * clamp(1 - Math.abs(f.o) * 1.15);
    glows[1].uniforms.uA.value = p.op * lit;
    lightL.uniforms.uA.value = p.op * clamp((p.ry - 4) / 28, 0, 0.9);
    lightR.uniforms.uA.value = p.op * clamp((6 - p.ry) / 16, 0, 0.9);
    shade.uniforms.uA.value = p.op * f.bo;
    label.uniforms.uA.value = p.op * f.bo * 0.9;
    if (bars) {
      specs.forEach((b, i) => {
        const k = clamp(f.bo * 1.45 - b.lag);
        S.makeScale(b.w, b.h, Math.max(0.6, b.dz * k)).setPosition(b.x, b.y, 0);
        bars!.setMatrixAt(i, S);
      });
      bars.instanceMatrix.needsUpdate = true;
    }
    if (timer && !waiting) { query = ctx.createQuery(); if (query) ctx.beginQuery(timer.TIME_ELAPSED_EXT, query); }
    gl.render(scene, camera);
    labStats.drawCalls = gl.info.render.calls;
    if (timer && query) {
      if (!waiting) { ctx.endQuery(timer.TIME_ELAPSED_EXT); waiting = true; }
      else if (ctx.getQueryParameter(query, ctx.QUERY_RESULT_AVAILABLE)) {
        if (!ctx.getParameter(timer.GPU_DISJOINT_EXT)) labStats.gpuMs.push(ctx.getQueryParameter(query, ctx.QUERY_RESULT) / 1e6);
        ctx.deleteQuery(query); query = null; waiting = false;
      }
    }
  };

  const resize = async (geo: Geo) => {
    // Artwork depends on the width only; a phone's address bar changes just the height.
    const key = `${geo.cw.toFixed(1)}|${geo.vw}`;
    if (key !== builtFor) { await build(geo); builtFor = key; }
    view(geo);
  };
  await resize(first);
  return { draw, resize, dispose: () => { bin.forEach((b) => b.dispose()); gl.dispose(); } };
}
