import { screenTone, tone } from "@/components/carousel-refined/analyticsData";

// One plan going through the supervised pipeline, as the real workflows run it:
// draft, check, one correction, a second check, a person's approval, delivery.
// (n8n: "Full Pipeline v2 with order gate" and "Plan Approval and Delivery".)
// The run itself is an illustration: no customer data and no timings are shown.
//
// Everything on the display is a function of two numbers, the time in the story
// and how far the display is out, so the flat and the raised copy always agree.

export const COLORS = { draft: "#3CC8F5", check: "#8B7CFF", fix: "#FF8A6B", approve: "#E2B94F", send: "#4FCB92" };
export type NodeId = keyof typeof COLORS;
export const OK = "#4FCB92";
export const BAD = "#FF6B5E";
export const W = 230;
export const H = 150;
export const R = 10;
export const NODES: { id: NodeId; x: number; y: number; label: string; sub: string }[] = [
  { id: "draft", x: 46, y: 150, label: "Draft", sub: "AI writes the plan" },
  { id: "check", x: 358, y: 150, label: "Check", sub: "Claims reviewed" },
  { id: "fix", x: 358, y: 430, label: "Fix", sub: "Corrects the draft" },
  { id: "approve", x: 670, y: 150, label: "Your approval", sub: "A person decides" },
  { id: "send", x: 982, y: 150, label: "Delivered", sub: "To the customer" },
];
const at = (id: NodeId) => NODES.find((n) => n.id === id)!;

/* ───── Where the document goes ───── */
const RIGHT = W - 40, LEFT = 48, SLOT = 106, FIX_SLOT = 44;
const stop = (id: NodeId, dx: number, dy = SLOT): [number, number] => [at(id).x + dx, at(id).y + dy];
type Leg = { from: number; to: number; path: [number, number][] };
/** The trip, in milliseconds. Between legs the document waits at its node. */
const LEGS: Leg[] = [
  { from: 380, to: 850, path: [stop("draft", RIGHT), stop("check", RIGHT)] },
  { from: 1480, to: 1840, path: [stop("check", RIGHT), stop("fix", RIGHT, FIX_SLOT)] },
  { from: 1960, to: 2300, path: [stop("fix", RIGHT, FIX_SLOT), stop("fix", LEFT, FIX_SLOT)] },
  { from: 2300, to: 2640, path: [stop("fix", LEFT, FIX_SLOT), stop("check", LEFT)] },
  { from: 2640, to: 2860, path: [stop("check", LEFT), stop("check", RIGHT)] },
  { from: 3080, to: 3500, path: [stop("check", RIGHT), stop("approve", RIGHT)] },
  { from: 4030, to: 4430, path: [stop("approve", RIGHT), stop("send", RIGHT)] },
];
export const STORY_MS = 4750;
const FLAGGED = 1260, FIXED = 2130, PASSED = 2960, APPROVED = 3900, DELIVERED = 4470;

/** Connections, and when each is travelled. */
export const EDGES: { id: string; d: string; from: number; to: number; color: string }[] = [
  { id: "e0", d: `M${46 + W} 256H358`, from: 520, to: 720, color: OK },
  { id: "e1", d: `M${358 + RIGHT} ${150 + H}V430`, from: 1530, to: 1760, color: BAD },
  { id: "e2", d: `M${358 + LEFT} 430V${150 + H}`, from: 2360, to: 2590, color: OK },
  { id: "e3", d: `M${358 + W} 256H670`, from: 3200, to: 3380, color: OK },
  { id: "e4", d: `M${670 + W} 256H982`, from: 4140, to: 4310, color: OK },
];
/** When the document is at each node. */
const HERE: Record<NodeId, [number, number][]> = { draft: [[0, 520]], check: [[720, 1530], [2590, 3200]], fix: [[1720, 2400]], approve: [[3360, 4140]], send: [[4300, 9e9]] };
const STATUS: [number, string][] = [[0, "Writing the plan"], [850, "Checking"], [FLAGGED, "1 problem found"], [1840, "Correcting it"], [2640, "Checking again"], [PASSED, "Passed"], [3440, "Waiting for your approval"], [APPROVED, "Approved"], [DELIVERED, "Delivered"]];
export const ROWS = [["Sources", 1000], ["Figures", 1130], ["Claims", FLAGGED]] as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
/** Rises a little past its size and settles. */
const pop = (t: number, a: number) => { const x = clamp((t - a) / 260); return x === 0 ? 0 : 1 + 1.9 * (x - 1) ** 3 + 0.9 * (x - 1) ** 2; };
const n = (v: number) => String(Math.round(v * 100) / 100);
const box = (x: number, y: number, w: number, h: number) => `M${n(x + R)} ${n(y)}h${w - 2 * R}a${R} ${R} 0 0 1 ${R} ${R}v${h - 2 * R}a${R} ${R} 0 0 1 -${R} ${R}h-${w - 2 * R}a${R} ${R} 0 0 1 -${R} -${R}v-${h - 2 * R}a${R} ${R} 0 0 1 ${R} -${R}z`;

/** How far a front comes forward, leaning as the Analytics bars do. */
const OUT = { x: 17, y: 13.4 };
/** Unit normal to that direction: where the side meets the rounded corners. */
const NX = 0.619, NY = -0.785;
function side(x: number, y: number, w: number, h: number, dx: number, dy: number) {
  const a = [x + w - R + R * NX, y + R + R * NY], b = [x + R - R * NX, y + h - R - R * NY];
  return `${box(x, y, w, h)}M${n(a[0])} ${n(a[1])}L${n(a[0] + dx)} ${n(a[1] + dy)}L${n(b[0] + dx)} ${n(b[1] + dy)}L${n(b[0])} ${n(b[1])}Z`;
}

export const PANEL = { x: 670, y: 420, w: 542, h: 178 };
type Attrs = Record<string, string>;
/** Every value on the display at one instant, by element. */
export function frame(t: number, bo: number, raised: boolean): Record<string, Attrs> {
  const ink = raised ? screenTone : (c: string) => c;
  const f: Record<string, Attrs> = {};
  const lift: Partial<Record<NodeId, [number, number]>> = {};
  NODES.forEach(({ id, x, y }, i) => {
    const here = Math.max(...HERE[id].map(([a, b]) => ramp(t, a - 60, a + 160) * (1 - ramp(t, b - 60, b + 200))));
    const out = clamp(bo * 1.4 - i * 0.08) * (1 + here * 0.3);
    const dx = OUT.x * out, dy = OUT.y * out;
    lift[id] = [dx, dy];
    const c = COLORS[id];
    f[`${id}-shade`] = { d: box(x + dx * 1.35, y + dy * 1.55, W, H) };
    f[`${id}-side`] = { d: side(x, y, W, H, dx, dy) };
    f[`${id}-face`] = { transform: `translate(${n(dx)} ${n(dy)})` };
    f[`${id}-fill`] = { fill: ink(tone(c, -0.74 + 0.2 * Math.round(here * 12) / 12)) };
    f[`${id}-lit`] = { "stroke-opacity": n(0.55 + 0.45 * here) };
  });
  EDGES.forEach((e) => { f[e.id] = { "stroke-dashoffset": n(1.001 - ramp(t, e.from, e.to)) }; });

  // The document rides on whichever front it is nearest.
  let p = LEGS[0].path[0];
  for (const l of LEGS) {
    if (t < l.from) break;
    const k = ramp(t, l.from, l.to), [a, b] = l.path;
    p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  const base = clamp(bo * 1.4 - 0.1) * 1.15;
  f.doc = { transform: `translate(${n(p[0] + OUT.x * base)} ${n(p[1] + OUT.y * base)})` };
  const bad = t >= FLAGGED && t < FIXED, good = t >= PASSED;
  f["doc-bad"] = { transform: `translate(20 -24) scale(${n(bad ? pop(t, FLAGGED) : 0)})` };
  f["doc-ok"] = { transform: `translate(20 -24) scale(${n(good ? pop(t, PASSED) : 0)})` };
  f["doc-line"] = { fill: bad ? BAD : "#8FA3BD" };

  // Approval: a ring asks, then the tick lands.
  const wait = ramp(t, 3500, 3580) * (1 - ramp(t, APPROVED - 40, APPROVED + 40)), beat = ((t - 3500) % 400) / 400;
  f.ask = { r: n(20 + 12 * beat), "stroke-opacity": n(wait * (1 - beat)) };
  f.stamp = { transform: `translate(${LEFT} ${SLOT}) scale(${n(pop(t, APPROVED))})` };
  f.sent = { transform: `translate(${LEFT} ${SLOT}) scale(${n(pop(t, DELIVERED))})` };

  const status = STATUS.filter(([a]) => t >= a).pop()!;
  const hue = status[1] === "1 problem found" || status[1] === "Correcting it" ? BAD : status[1] === "Waiting for your approval" ? COLORS.approve : ["Passed", "Approved", "Delivered"].includes(status[1]) ? OK : "#F4F5F7";
  f.status = { text: status[1], fill: ink(hue) };
  const pd = clamp(bo * 1.4 - 0.3) * 0.7;
  f["panel-side"] = { d: side(PANEL.x, PANEL.y, PANEL.w, PANEL.h, OUT.x * pd, OUT.y * pd) };
  f["panel-face"] = { transform: `translate(${n(OUT.x * pd)} ${n(OUT.y * pd)})` };
  ROWS.forEach(([name, when], i) => {
    const claims = i === 2, wrong = claims && t >= when && t < PASSED;
    f[`${name}-ok`] = { transform: `scale(${n(claims ? pop(t, PASSED) : pop(t, when))})` };
    f[`${name}-bad`] = { transform: `scale(${n(wrong ? pop(t, when) : 0)})` };
  });
  return f;
}
