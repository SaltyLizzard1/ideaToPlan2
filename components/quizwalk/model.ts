import { HARD, HOURS, INCOME, PAIRS, SOFT, VALUES, type Option } from "./layout";

// Someone goes through the five real questions of Discover Your Idea and gets a
// match. Questions, choices, limits and colors are the site's own. The answers
// are a sample. The match is real: it comes from one of Liz's own results and
// names the two skills chosen here. Its closing comparison with other
// consultants, income range and saturation are left out as unsourced.

export type Step = { title: string; sub: string; count?: (n: number) => string; options: Option[]; picks: string[]; kind: "pill" | "pair"; max?: number };
export const STEPS: Step[] = [
  { title: "Your hard skills", sub: "Select everything that applies. Be generous.", options: HARD, picks: ["AI & automation tools", "Technical support & IT"], kind: "pill" },
  { title: "Your soft skills", sub: "Pick your top 5.", count: (n) => `${n}/5 selected`, options: SOFT, picks: ["Organizing & systemizing", "Problem-solving", "Teaching & explaining"], kind: "pill", max: 5 },
  { title: "How you like to work", sub: "Pick one from each pair.", options: PAIRS, picks: ["Behind the scenes", "Flexible hours", "Solo deep work", "Improving existing things"], kind: "pair" },
  { title: "What matters most", sub: "Pick your top 3.", count: (n) => `${n}/3 selected`, options: VALUES, picks: ["Freedom & location independence", "Helping people directly", "Learning & growing constantly"], kind: "pill", max: 3 },
  { title: "The practical part", sub: "Realistic expectations make better matches.", options: [...HOURS, ...INCOME], picks: ["10–20", "$1,000–$2,500"], kind: "pill" },
];
export const picked = (s: Step) => s.picks.map((p) => { const o = s.options.find((x) => x.label === p); if (!o) throw new Error(`${p} is not a choice in "${s.title}"`); return o; });
export const NEXT = { x: 990, y: 640, w: 170, h: 54 };
export const SUBMIT = { x: 800, y: 640, w: 360, h: 54 };

/* ───── When everything happens ───── */
type Click = { t: number; x: number; y: number };
const clicks: Click[] = [], picksAt: number[][] = [], starts: number[] = [];
let now = 250;
STEPS.forEach((s, i) => {
  starts.push(i === 0 ? 0 : now);
  const first = i === 0 ? 650 : 480;
  picksAt.push(picked(s).map((o, k) => { const t = now + first + k * 300; clicks.push({ t, x: o.x + Math.min(o.w * 0.72, o.w - 34), y: o.y + o.h * 0.62 }); return t; }));
  const go = i === STEPS.length - 1 ? SUBMIT : NEXT, t = now + first + (s.picks.length - 1) * 300 + 420;
  clicks.push({ t, x: go.x + go.w * 0.62, y: go.y + go.h * 0.6 });
  now = t + 130;
});
const RESULT = now;
export const QUIZ_MS = RESULT + 2400;
export const QUIZ_LINGER_MS = QUIZ_MS - 3700;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const n = (v: number) => String(Math.round(v * 100) / 100);
type Attrs = Record<string, string>;

function cursor(t: number): Attrs {
  let from = { t: 0, x: 700, y: 560 };
  for (const c of clicks) {
    if (t <= c.t) { const u = ramp(t, from.t + 70, c.t - 40); from = { t, x: from.x + (c.x - from.x) * u, y: from.y + (c.y - from.y) * u }; break; }
    from = c;
  }
  const press = clicks.reduce((v, c) => Math.max(v, ramp(t, c.t - 70, c.t) * (1 - ramp(t, c.t, c.t + 130))), 0);
  return { transform: `translate(${n(from.x)} ${n(from.y)}) scale(${n(1 - 0.16 * press)})`, opacity: n(ramp(t, 60, 260) * (1 - ramp(t, RESULT, RESULT + 140))) };
}

export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = {}, page = t >= RESULT ? 5 : starts.reduce((p, s, i) => (t >= s ? i : p), 0), out = clamp(bo);
  for (let i = 0; i < 6; i++) f[`q-${i}`] = { display: page === i ? "inline" : "none" };
  f["q-bar"] = { width: n(1096 * (0.2 + starts.slice(1).reduce((v, s) => v + 0.2 * ramp(t, s, s + 320), 0))) };
  STEPS.forEach((s, i) => {
    const done = picksAt[i].filter((p) => t >= p).length;
    if (s.count) f[`q-count-${i}`] = { text: s.count(done) };
    if (s.max && s.max <= s.picks.length) f[`q-full-${i}`] = { opacity: n(ramp(t, picksAt[i][s.max - 1], picksAt[i][s.max - 1] + 180)) };
    picked(s).forEach((o, k) => {
      const at = picksAt[i][k], on = t >= at ? 1 : 0, pop = 1 + (s.kind === "pair" ? 0.045 : 0.1) * on * (1 - ramp(t, at + 60, at + 300)) + 0.02 * on * out, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      f[`q-pick-${i}-${k}`] = { opacity: String(on), transform: `translate(${n(cx)} ${n(cy)}) scale(${n(pop)}) translate(${n(-cx)} ${n(-cy)})` };
    });
  });
  // The match lifts toward the viewer on a soft shadow.
  const up = ramp(t, RESULT, RESULT + 520), s = 0.9 + 0.1 * up;
  f["q-card"] = { opacity: n(ramp(t, RESULT, RESULT + 200)), transform: `translate(640 404) scale(${n(s)}) translate(-640 -404) translate(0 ${n(-6 * up * out)})` };
  f["q-shade"] = { opacity: n(up * out), transform: `translate(${n(12 * up)} ${n(20 * up)})` };
  f["q-why"] = { opacity: n(ramp(t, RESULT + 450, RESULT + 750)) };
  f["q-step"] = { opacity: n(ramp(t, RESULT + 1500, RESULT + 1800)) };
  f["q-cursor"] = cursor(t);
  return f;
}
