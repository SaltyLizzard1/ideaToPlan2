import { BARS } from "@/components/journey/model";

// Three questions a visitor asks, answered in turn by three real tools on the
// site: What's Stopping You, the Leap Calculator, Discover Your Idea. It is an
// example visitor: the first two answers come from the tools' own scoring and
// formula with example inputs. The three matches are real, from one of Liz's
// own results (December 2026), with titles shortened.

export const ASKS = [
  { lines: ["Am I ready to go?"], answer: "Money is in the way" },
  { lines: ["How long will", "my money last?"], answer: "11 months" },
  { lines: ["How will I", "support myself?"], answer: "" },
];
export { BARS };
export const MONTHS = 11, CELLS = 24;
export const BAR_W = 330;

const SECOND = 2800, THIRD = 5400;
export const ASK_MS = 8000;
export const ASK_LINGER_MS = 4400;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const n = (v: number) => String(Math.round(v * 100) / 100);
type Attrs = Record<string, string>;

const SMALL = 48 / 70, LEAD = 68;
export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = {}, out = clamp(bo);
  const b = ramp(t, SECOND, SECOND + 520), c = ramp(t, THIRD, THIRD + 520);
  const lit = [1 - b, b * (1 - c), c], told = [b, c, 0];

  // The current question is large; the others step back and keep their answers.
  let y = 113, top = 0, tall = 0;
  ASKS.forEach((q, i) => {
    const u = lit[i], s = SMALL + (1 - SMALL) * u, start = y;
    if (i) y += 45 + 23 * Math.max(u, lit[i - 1]);
    const from = i ? y : start, base = from + 49 * s, last = base + (q.lines.length - 1) * LEAD * s;
    f[`a-q-${i}`] = { transform: `translate(74 ${n(base)}) scale(${Math.round(s * 10000) / 10000})` };
    f[`a-dark-${i}`] = { opacity: n(u) };
    f[`a-gray-${i}`] = { opacity: n(1 - u) };
    f[`a-told-${i}`] = { opacity: n(ramp(told[i], 0.55, 1)), transform: `translate(74 ${n(last + 42)})` };
    f[`a-link-${i}`] = { opacity: n(ramp(u, 0.6, 1)), transform: `translate(74 ${n(last + 64)})` };
    y = last + Math.max(42 * told[i], 72 * u);
    top += u * (from - 1); tall += u * (y - from + 6);
  });
  f["a-mark"] = { y: n(top), height: n(tall) };

  const card = (k: string, on: number, off: number) => {
    const o = on * (1 - off);
    f[k] = { display: o > 0 ? "inline" : "none", opacity: n(o), transform: `translate(0 ${n(26 * (1 - on) - 16 * off)})` };
  };
  // 1. What is in the way.
  card("a-one", 1, ramp(t, SECOND, SECOND + 260));
  BARS.forEach((r, i) => { f[`a-bar-${r.id}`] = { width: n(BAR_W * (r.score / 12) * ramp(t, 250 + i * 110, 950 + i * 110)) }; });
  f["a-one-title"] = { opacity: n(ramp(t, 1050, 1350)) };
  // 2. How long it lasts. The figure appears once; the months fill in.
  card("a-two", ramp(t, SECOND + 130, SECOND + 480), ramp(t, THIRD, THIRD + 260));
  for (let i = 0; i < MONTHS; i++) f[`a-m-${i}`] = { opacity: n(ramp(t, SECOND + 620 + i * 62, SECOND + 800 + i * 62)) };
  f["a-two-title"] = { opacity: n(ramp(t, SECOND + 1250, SECOND + 1550)) };
  // 3. One match comes forward and two more fan out from behind it.
  const come = ramp(t, THIRD + 130, THIRD + 540), fan = ramp(t, THIRD + 820, THIRD + 1500);
  f["a-three"] = { display: come > 0 ? "inline" : "none" };
  f["a-front"] = { opacity: n(come), transform: `translate(882 372) scale(${n(0.9 + 0.1 * come)}) translate(-882 -372) translate(0 ${n(-5 * come * out)})` };
  f["a-up"] = { opacity: n(ramp(fan, 0, 0.25)), transform: `translate(0 ${n(150 * (1 - fan))}) rotate(${n(2.4 * fan)} 908 198)` };
  f["a-down"] = { opacity: n(ramp(fan, 0, 0.25)), transform: `translate(0 ${n(-150 * (1 - fan))}) rotate(${n(-2.4 * fan)} 908 576)` };
  return f;
}
