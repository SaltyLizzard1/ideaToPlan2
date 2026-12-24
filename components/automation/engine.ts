import { screenTone, tone } from "@/components/carousel-refined/analyticsData";

// A supervised run of the plan pipeline, one pulse at a time.
//
// The stages and their order are those of the live workflows as read on
// 23 December 2026 ("Full Pipeline v2 with order gate", 74 nodes, and "Plan
// Approval and Delivery"), grouped into nine: order gate, web research,
// computed figures, AI writing, claim validation, a pass-or-correct decision,
// one AI correction, a person's approval, delivery by email with a PDF.
// What happens in this run, and how long it takes, is an illustration.
//
// Everything on the display is a function of the time in the run and of how
// far the display is out, so the flat and the raised copy always agree.

export type NodeId = "order" | "research" | "figures" | "write" | "validate" | "route" | "correct" | "approve" | "deliver";
export type Role = "logic" | "ai" | "human" | "done";
export const ROLE: Record<Role, { color: string; label: string }> = {
  logic: { color: "#3CC8F5", label: "Business logic" },
  ai: { color: "#A08CFF", label: "AI at work" },
  human: { color: "#F3DDA6", label: "Human decision" },
  done: { color: "#4FE0A0", label: "Complete" },
};
/** The four states of a connection: waiting, carrying the pulse, completed, correcting. */
export const LIVE = "#7FE6FF";
export const OK = "#4FE0A0";
export const BAD = "#FFA63D";
// Three wide columns: on a laptop one unit is well under half a pixel, so type has to be large to be read.
export const W = 342;
export const H = 96;
const R = 14;
const COL = [40, 469, 898], ROW = [74, 247, 420, 593];
/**
 * Two levels on every module: what the business gets, then how it is built.
 * The second line was read from the workflows, not assumed:
 *   Stripe      app/api/stripe-webhook verifies the payment, then calls the n8n Webhook node
 *   Perplexity  HTTP Request nodes "Growth Research" and "Market Research" (through OpenRouter)
 *   Brave       HTTP Request node "Brave Search"
 *   JavaScript  Code node "Compute Financials"
 *   Claude      LLM Chain and HTTP Request nodes for writing, review and revision (through OpenRouter)
 *   IF          "Needs Revision"
 *   Gmail       "Approval Email" (operation: send and wait) and "Send to Customer"
 * `kind` is the n8n node type that does the stage's work.
 */
export const NODES: { id: NodeId; x: number; y: number; title: string; tech: string; kind: string; role: Role }[] = [
  { id: "order", x: COL[0], y: ROW[0], title: "Verify Order", tech: "Stripe · Webhook", kind: "Webhook node", role: "logic" },
  { id: "research", x: COL[1], y: ROW[0], title: "Research", tech: "Perplexity · Brave", kind: "HTTP Request node", role: "ai" },
  { id: "figures", x: COL[2], y: ROW[0], title: "Calculate", tech: "Code · JavaScript", kind: "Code node", role: "logic" },
  { id: "write", x: COL[0], y: ROW[1], title: "Generate Plan", tech: "Claude · OpenRouter", kind: "LLM Chain node", role: "ai" },
  { id: "validate", x: COL[1], y: ROW[1], title: "Validate", tech: "Claude · Code", kind: "HTTP Request node", role: "ai" },
  { id: "route", x: COL[2], y: ROW[1], title: "Route", tech: "IF · True/False", kind: "IF node", role: "logic" },
  { id: "approve", x: COL[2], y: ROW[2], title: "Human Approval", tech: "Gmail · Send and Wait", kind: "Gmail node", role: "human" },
  { id: "deliver", x: COL[2], y: ROW[3], title: "Deliver", tech: "PDF · Gmail", kind: "Gmail node", role: "done" },
  { id: "correct", x: COL[1], y: ROW[2], title: "Revise", tech: "Claude · Loop", kind: "HTTP Request node", role: "ai" },
];

/* ───── Connections ───── */
type P = [number, number];
type Cubic = [P, P, P, P];
const mid = (row: number) => ROW[row] + H / 2, foot = (row: number) => ROW[row] + H, lane = (ROW[0] + H + ROW[1]) / 2;
const line = (a: P, b: P): Cubic => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3], b];
/** A shallow S, so even neighbours are joined by a cable rather than a rule. */
const cable = (a: P, b: P, sag: number): Cubic => [a, [a[0] + 46, a[1] + sag], [b[0] - 46, b[1] - sag], b];
const right = COL[2] + W, inner = COL[1] + W, gap = (inner + COL[2]) / 2;
/** Where Route's two answers leave it, and where Validate and Revise face each other. */
const NO = COL[2] + 62, YES = COL[2] + 258, BACK = COL[1] + W / 2;
/** `maybe` connections are taken only if the decision says so, and are dashed until then. */
const ROUTES: Record<string, { parts: Cubic[]; maybe?: boolean }> = {
  "order-research": { parts: [cable([COL[0] + W, mid(0)], [COL[1], mid(0)], 13)] },
  "research-figures": { parts: [cable([inner, mid(0)], [COL[2], mid(0)], -13)] },
  "figures-write": { parts: [[[right, mid(0)], [1284, mid(0)], [1284, lane], [right - 44, lane]], line([right - 44, lane], [COL[0] + 44, lane]), [[COL[0] + 44, lane], [-4, lane], [-4, mid(1)], [COL[0], mid(1)]]] },
  "write-validate": { parts: [cable([COL[0] + W, mid(1)], [COL[1], mid(1)], 13)] },
  "validate-route": { parts: [cable([inner, mid(1)], [COL[2], mid(1)], -13)] },
  "route-correct": { parts: [[[NO, foot(1)], [NO, foot(1) + 50], [gap, foot(1) + 18], [gap, foot(1) + 72]], [[gap, foot(1) + 72], [gap, mid(2) - 12], [gap - 12, mid(2)], [inner, mid(2)]]], maybe: true },
  "correct-validate": { parts: [line([BACK, ROW[2]], [BACK, foot(1)])], maybe: true },
  "route-approve": { parts: [line([YES, foot(1)], [YES, ROW[2]])], maybe: true },
  "approve-deliver": { parts: [line([YES, foot(2)], [YES, ROW[3]])] },
};
const cubic = ([a, b, c, d]: Cubic, t: number): P => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as P;
};
/** Points at even distances along each connection, so the pulse keeps one speed round the bends. */
function measure(parts: Cubic[]) {
  const raw = parts.flatMap((p, i) => Array.from({ length: 41 }, (_, k) => cubic(p, k / 40)).slice(i ? 1 : 0));
  const run = [0];
  for (let i = 1; i < raw.length; i++) run.push(run[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const length = run[run.length - 1];
  return { length, at: (dist: number): P => {
    const s = Math.max(0, Math.min(length, dist));
    let i = 1;
    while (i < run.length - 1 && run[i] < s) i++;
    const k = (s - run[i - 1]) / (run[i] - run[i - 1] || 1);
    return [raw[i - 1][0] + (raw[i][0] - raw[i - 1][0]) * k, raw[i - 1][1] + (raw[i][1] - raw[i - 1][1]) * k];
  } };
}
const n = (v: number) => String(Math.round(v * 100) / 100);
export const WIRES = Object.entries(ROUTES).map(([id, { parts, maybe }]) => ({
  id, maybe, ...measure(parts),
  d: parts.map((p, i) => `${i ? "" : `M${p[0].join(" ")}`}C${p.slice(1).map((q) => q.join(" ")).join(" ")}`).join(""),
  start: parts[0][0], end: parts[parts.length - 1][3],
}));
export const PORTS: { key: string; at: P; side: "in" | "out"; wire: string }[] = WIRES.flatMap((w) => [{ key: `${w.id}-out`, at: w.start, side: "out" as const, wire: w.id }, { key: `${w.id}-in`, at: w.end, side: "in" as const, wire: w.id }]);

/* ───── The run ───── */
type Step = { node: NodeId; ms: number; bad?: boolean } | { wire: string; ms: number; color: string };
const PACE = 0.84;
const STEPS: Step[] = [
  { node: "order", ms: 380 },
  { wire: "order-research", ms: 450, color: LIVE }, { node: "research", ms: 600 },
  { wire: "research-figures", ms: 450, color: LIVE }, { node: "figures", ms: 440 },
  { wire: "figures-write", ms: 960, color: LIVE }, { node: "write", ms: 580 },
  { wire: "write-validate", ms: 450, color: LIVE }, { node: "validate", ms: 860, bad: true },
  { wire: "validate-route", ms: 450, color: LIVE }, { node: "route", ms: 280, bad: true },
  { wire: "route-correct", ms: 620, color: BAD }, { node: "correct", ms: 580 },
  { wire: "correct-validate", ms: 380, color: BAD }, { node: "validate", ms: 500 },
  { wire: "validate-route", ms: 450, color: LIVE }, { node: "route", ms: 220 },
  { wire: "route-approve", ms: 380, color: LIVE }, { node: "approve", ms: 1160 },
  { wire: "approve-deliver", ms: 380, color: LIVE }, { node: "deliver", ms: 640 },
];
type Timed = Step & { from: number; to: number };
const RUN: Timed[] = [];
for (const s of STEPS) { const from = RUN.length ? RUN[RUN.length - 1].to : 0; RUN.push({ ...s, from, to: from + s.ms * PACE }); }
export const RUN_MS = RUN[RUN.length - 1].to;
const visits = (id: NodeId) => RUN.filter((s): s is Timed & { node: NodeId; bad?: boolean } => "node" in s && s.node === id);
const trips = (id: string) => RUN.filter((s): s is Timed & { wire: string; color: string } => "wire" in s && s.wire === id);
const VISITS = Object.fromEntries(NODES.map((k) => [k.id, visits(k.id)])) as Record<NodeId, ReturnType<typeof visits>>;
const TRIPS = Object.fromEntries(WIRES.map((w) => [w.id, trips(w.id)]));
const [first, second] = VISITS.validate, ask = VISITS.approve[0], fix = VISITS.correct[0], end = VISITS.deliver[0];
const FLAGGED = first.from + 560 * PACE, PASSED = second.from + 340 * PACE, APPROVED = ask.from + 860 * PACE, DELIVERED = end.from + 260 * PACE;
const STATUS: [number, string, string, Role][] = [
  [0, "Verifying the order", "", "logic"],
  [VISITS.research[0].from, "Researching the market", "", "ai"],
  [VISITS.figures[0].from, "Calculating the figures", "", "logic"],
  [VISITS.write[0].from, "Writing the plan", "", "ai"],
  [first.from, "Validating the draft", "", "ai"],
  [FLAGGED, "1 unsupported claim", BAD, "ai"],
  [VISITS.route[0].from, "Sent for correction", BAD, "logic"],
  [fix.from, "Correcting the claim", "", "ai"],
  [second.from, "Validating again", "", "ai"],
  [PASSED, "All checks passed", OK, "ai"],
  [ask.from, "Waiting for approval", ROLE.human.color, "human"],
  [APPROVED, "Approved by a person", ROLE.human.color, "human"],
  [DELIVERED, "Delivered", OK, "done"],
];
export const CHECKS = [["Sources", first.from + 200 * PACE], ["Figures", first.from + 380 * PACE], ["Claims", FLAGGED]] as const;
export const PANEL = { x: COL[0], y: 571, w: inner - COL[0], h: 118 };

/* ───── Shapes ───── */
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const pop = (t: number, a: number) => { const x = clamp((t - a) / 280); return x === 0 ? 0 : 1 + 1.9 * (x - 1) ** 3 + 0.9 * (x - 1) ** 2; };
export const box = (x: number, y: number, w: number, h: number) => `M${n(x + R)} ${n(y)}h${w - 2 * R}a${R} ${R} 0 0 1 ${R} ${R}v${h - 2 * R}a${R} ${R} 0 0 1 -${R} ${R}h-${w - 2 * R}a${R} ${R} 0 0 1 -${R} -${R}v-${h - 2 * R}a${R} ${R} 0 0 1 ${R} -${R}z`;
type Entry = "left" | "right" | "top";
/** The side each module is entered from: its edge lights up from there, both ways round. */
export const ENTRY: Partial<Record<NodeId, Entry>> = { correct: "right", approve: "top", deliver: "top" };
export function halfEdges(entry: Entry = "left"): [string, string] {
  const q = R - 1, x = YES - COL[2];
  if (entry === "top") return [
    `M${x} 1H${W - R}a${q} ${q} 0 0 1 ${q} ${q}V${H - R}a${q} ${q} 0 0 1 -${q} ${q}H${W / 2}`,
    `M${x} 1H${R}a${q} ${q} 0 0 0 -${q} ${q}V${H - R}a${q} ${q} 0 0 0 ${q} ${q}H${W / 2}`,
  ];
  const [a, b, d] = entry === "left" ? [1, W - 1, 1] : [W - 1, 1, -1], [cw, ccw] = entry === "left" ? [1, 0] : [0, 1];
  return [
    `M${a} ${H / 2}V${R}a${q} ${q} 0 0 ${cw} ${d * q} -${q}H${b - d * q}a${q} ${q} 0 0 ${cw} ${d * q} ${q}V${H / 2}`,
    `M${a} ${H / 2}V${H - R}a${q} ${q} 0 0 ${ccw} ${d * q} ${q}H${b - d * q}a${q} ${q} 0 0 ${ccw} ${d * q} -${q}V${H / 2}`,
  ];
}
/** How far the glass comes forward, leaning as the Analytics bars do. */
const OUT = { x: 13, y: 10.3 };
const NX = 0.619, NY = -0.785;
/** The glass behind each front, seen past its upper left edge. */
export function depth(x: number, y: number, w: number, h: number, dx: number, dy: number) {
  const a: P = [x + w - R + R * NX, y + R + R * NY], b: P = [x + R - R * NX, y + h - R - R * NY];
  // The upper left outline at the back, then back along the front.
  const arc = (px: number, py: number, sweep: number) => `L${n(px + x + w - R)} ${n(py + y)}A${R} ${R} 0 0 ${sweep} ${n(px + a[0])} ${n(py + a[1])}`;
  return `M${n(b[0])} ${n(b[1])}A${R} ${R} 0 0 1 ${n(x)} ${n(y + h - R)}V${n(y + R)}A${R} ${R} 0 0 1 ${n(x + R)} ${n(y)}${arc(0, 0, 1)}L${n(a[0] + dx)} ${n(a[1] + dy)}A${R} ${R} 0 0 0 ${n(x + w - R + dx)} ${n(y + dy)}H${n(x + R + dx)}A${R} ${R} 0 0 0 ${n(x + dx)} ${n(y + R + dy)}V${n(y + h - R + dy)}A${R} ${R} 0 0 0 ${n(b[0] + dx)} ${n(b[1] + dy)}Z`;
}
const noise = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const points = (ps: P[]) => ps.map((p, i) => `${i ? "L" : "M"}${n(p[0])} ${n(p[1])}`).join("");

type Attrs = Record<string, string>;
const HIDDEN = "M0 0";
/** Every value on the display at one instant, by element. */
export function frame(t: number, bo: number, raised: boolean): Record<string, Attrs> {
  const ink = raised ? screenTone : (c: string) => c;
  const f: Record<string, Attrs> = {};
  const out = clamp(bo), dx = OUT.x * out, dy = OUT.y * out;
  f.front = { transform: `translate(${n(dx)} ${n(dy)})` };
  f.depth = { d: NODES.map((k) => depth(k.x, k.y, W, H, dx, dy)).join("") };
  f.shade = { d: NODES.map((k) => box(k.x + dx * 1.7, k.y + dy * 2, W, H)).join("") };
  f["panel-depth"] = { d: depth(PANEL.x, PANEL.y, PANEL.w, PANEL.h, dx, dy) };

  for (const { id } of NODES) {
    const seen = VISITS[id];
    const now = seen.filter((v) => t >= v.from).pop();
    const wrong = !!now?.bad && t >= (id === "validate" ? FLAGGED : now.from) && t < PASSED;
    const live = id === "deliver" ? OK : id === "approve" ? ROLE.human.color : LIVE;
    const glow = now ? ramp(t, now.from, now.from + 120) * (1 - (id === "deliver" ? 0.4 : 1) * ramp(t, now.to, now.to + 380)) : 0;
    const round = now ? clamp((t - now.from) / 260) : 0;
    const mark = now ? (id === "approve" ? APPROVED : id === "deliver" ? DELIVERED : id === "validate" ? (now.bad ? FLAGGED : PASSED) : now.to) : 0;
    const finished = !!now && t >= mark && !wrong;
    // Waiting is quiet, working is bright, finished settles back to a thin green edge.
    const color = ink(wrong ? BAD : glow > 0.02 || !finished ? live : id === "approve" ? ROLE.human.color : OK);
    f[`${id}-edge`] = { "stroke-dashoffset": n(1.001 - (seen[0] && t > seen[0].to ? 1.001 : round)), stroke: color, "stroke-opacity": n((wrong ? 0.75 : 0.42) + (wrong ? 0.25 : 0.58) * glow), "stroke-width": n(2 + 1.4 * glow) };
    f[`${id}-glow`] = { stroke: color, "stroke-opacity": n(0.2 * glow) };
    f[`${id}-tint`] = { fill: color, "fill-opacity": n(0.12 * glow) };
    f[`${id}-text`] = { opacity: n(now ? 0.94 + 0.06 * ramp(t, now.from, now.from + 120) : 0.84) };
    // Processing: the ring fills while the stage works. A person's stage waits first.
    const work = !now ? 0 : id === "approve" ? ramp(t, APPROVED - 160, APPROVED) : clamp((t - now.from) / (now.to - now.from));
    f[`${id}-ring`] = { "stroke-dashoffset": n(1.001 * (1 - work)), stroke: color };
    f[`${id}-ok`] = { transform: `translate(59 68) scale(${n(finished ? pop(t, mark) : 0)})` };
    f[`${id}-bad`] = { transform: `translate(59 68) scale(${n(wrong ? pop(t, mark) : 0)})` };
  }

  for (const w of WIRES) {
    const trip = TRIPS[w.id], now = trip.filter((k) => t >= k.from).pop();
    // The branch stays amber until the corrected claim has passed; every other finished connection is green.
    const color = ink(now?.color === BAD && t < PASSED ? BAD : OK);
    const lit = now ? clamp((t - trip[0].from) / (trip[0].to - trip[0].from)) : 0;
    f[`${w.id}-lit`] = { "stroke-dashoffset": n(1.001 * (1 - lit)), stroke: color };
    f[`${w.id}-out`] = { fill: lit > 0 ? color : ink("#2C456E") };
    f[`${w.id}-in`] = { fill: lit >= 1 ? color : ink("#2C456E") };
  }

  // The pulse: a bright core, a tapering glow and two thin filaments that follow it.
  const go = RUN.find((s): s is Timed & { wire: string; color: string } => "wire" in s && t >= s.from && t < s.to);
  if (go) {
    const w = WIRES.find((k) => k.id === go.wire)!, k = (t - go.from) / (go.to - go.from);
    const tail = Math.min(150, w.length * 0.72), head = k * (w.length + tail * 0.35);
    const trace = (len: number, count = 12) => points(Array.from({ length: count + 1 }, (_, i) => w.at(head - len + (len * i) / count)));
    const color = ink(go.color), [hx, hy] = w.at(head);
    f["pulse-wide"] = { d: trace(tail), stroke: color };
    f["pulse-mid"] = { d: trace(tail * 0.62), stroke: color };
    f["pulse-core"] = { d: trace(tail * 0.36), stroke: "#FFFFFF" };
    f["pulse-head"] = { transform: `translate(${n(hx)} ${n(hy)})`, color, opacity: "1" };
    const beat = Math.floor(t / 60);
    [0, 1].forEach((s) => {
      const count = 9, len = tail * 0.6;
      f[`arc-${s}`] = { d: points(Array.from({ length: count + 1 }, (_, i) => {
        const at = head - len + (len * i) / count, p = w.at(at), q = w.at(at + 2), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const off = noise(beat + s * 17, i) * 8.5 * Math.sin((Math.PI * i) / count);
        return [p[0] - ((q[1] - p[1]) / l) * off, p[1] + ((q[0] - p[0]) / l) * off] as P;
      })), stroke: ink(tone(go.color, 0.55)) };
    });
  } else {
    for (const k of ["pulse-wide", "pulse-mid", "pulse-core", "arc-0", "arc-1"]) f[k] = { d: HIDDEN };
    f["pulse-head"] = { opacity: "0" };
  }
  // Arrival: one small ring at the port.
  const hit = RUN.filter((s): s is Timed & { wire: string; color: string } => "wire" in s && t >= s.to).pop();
  const since = hit ? clamp((t - hit.to) / 300) : 1, port = hit && WIRES.find((k) => k.id === hit.wire)!.end;
  f.hit = { transform: port ? `translate(${port[0]} ${port[1]})` : "translate(0 0)", r: n(6 + 18 * since), "stroke-opacity": n(0.8 * (1 - since)), stroke: ink(hit?.color ?? OK) };

  // Which way the decision went.
  const choice = (from: number) => n(0.42 + 0.58 * ramp(t, from, from + 160));
  const fixed = ramp(t, PASSED, PASSED + 200);
  f["say-correct"] = { "fill-opacity": n(0.42 + 0.58 * ramp(t, VISITS.route[0].from, VISITS.route[0].from + 160) * (1 - fixed)), fill: ink(t >= VISITS.route[0].from && fixed < 1 ? BAD : "#F4F5F7") };
  f["say-pass"] = { "fill-opacity": choice(VISITS.route[1].from), fill: ink(t >= VISITS.route[1].from ? OK : "#F4F5F7") };

  // Waiting for a person: slow, calm rings. Delivery: two rings go out once.
  const wait = ramp(t, ask.from + 60, ask.from + 200) * (1 - ramp(t, APPROVED - 80, APPROVED + 40)), beat = ((t - ask.from) % 420) / 420;
  f.ask = { r: n(27 + 13 * beat), "stroke-opacity": n(0.9 * wait * (1 - beat)) };
  [0, 1].forEach((k) => { const g = clamp((t - DELIVERED - k * 130) / 620); f[`sent-${k}`] = { r: n(27 + 74 * (1 - (1 - g) ** 2)), "stroke-opacity": n(t < DELIVERED ? 0 : 0.75 * (1 - g)) }; });

  const [, text, hue, role] = STATUS.filter(([a]) => t >= a).pop()!;
  f.status = { text, fill: ink(hue || "#F4F5F7") };
  const busy = RUN.filter((k): k is Timed & { node: NodeId } => "node" in k && t >= k.from).pop()!;
  f.kind = { text: NODES.find((k) => k.id === busy.node)!.kind };
  f.role = { text: ROLE[role].label, fill: ink(ROLE[role].color) };
  f["panel-edge"] = { stroke: ink(hue || "#7FA6D8") };
  CHECKS.forEach(([name, when], i) => {
    const wrong = i === 2 && t >= when && t < PASSED;
    f[`${name}-ok`] = { transform: `scale(${n(pop(t, i === 2 ? PASSED : when))})` };
    f[`${name}-bad`] = { transform: `scale(${n(wrong ? pop(t, when) : 0)})` };
  });
  return f;
}
