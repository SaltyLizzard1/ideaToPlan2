import { SCORES } from "@/components/journey/model";
import { runway } from "@/components/runway/model";

// What someone says, then what the site works out. The Runway Builder result is
// the turning point: its two real buttons lead first to the calculator, then,
// once the savings are known, to the assessment.
//
// Real: the questions, answers, scoring, button names and formula. Example: this
// visitor's answers and savings. The match is from one of Liz's own results
// (December 2026) and names the two skills picked here. The result comes from
// all sixteen answers, and nothing passes from the calculator to the
// assessment: the person goes back and chooses.

const lowest = Object.entries(SCORES).sort((a, b) => a[1] - b[1])[0][0];
if (lowest !== "runway") throw new Error("Money no longer scores lowest in the example");
const plan = runway({ entertainment: 100, dining: 100 });
export const ARRIVE = plan.arrival, MONTHLY = plan.monthly, MONTHS = plan.months, SAVED = 20000, CELLS = 24;

export const ASKS = [
  { lines: ["Am I ready to go?"], answer: "Bottleneck: money" },
  { lines: ["How long will", "my money last?"], answer: `${MONTHS} months` },
  { lines: ["How will I", "support myself?"], answer: "" },
];
export const HOURS = [
  { label: "<5", x: 658, y: 450, w: 104 }, { label: "5–10", x: 776, y: 450, w: 142 }, { label: "10–20", x: 932, y: 450, w: 166 },
  { label: "20–30", x: 658, y: 526, w: 166 }, { label: "30+", x: 838, y: 526, w: 128 },
];
export const SKILLS = [{ label: "AI & automation tools", x: 658, y: 214, w: 470 }, { label: "Technical support & IT", x: 658, y: 292, w: 470 }];
export const PILL_H = 66;
export const IDEA_BTN = { x: 658, y: 452, w: 478, h: 70 }, CALC_BTN = { x: 658, y: 540, w: 478, h: 70 };

/* ───── When everything happens ───── */
const RESULT = 2500, OPEN_CALC = 4500, CALC = 4700, WORKED = 6500, BACK = 8900, OPEN_IDEA = 10200, QUIZ = 10400, MATCH = 12600;
const PICKS = [10950, 11350, 11850];
export const CHOICES_MS = 15200;
export const CHOICES_LINGER_MS = 11700;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const n = (v: number) => String(Math.round(v * 100) / 100);
type Attrs = Record<string, string>;

const CLICKS = [
  { t: OPEN_CALC, x: 1050, y: 588 }, { t: OPEN_IDEA, x: 1010, y: 500 },
  { t: PICKS[0], x: 1098, y: 258 }, { t: PICKS[1], x: 1100, y: 336 }, { t: PICKS[2], x: 1070, y: 492 },
];
function cursor(t: number): Attrs {
  let from = { t: 3300, x: 1090, y: 680 };
  for (const c of CLICKS) {
    if (t <= c.t) { const u = ramp(t, Math.max(from.t + 90, c.t - 850), c.t - 60); from = { t, x: from.x + (c.x - from.x) * u, y: from.y + (c.y - from.y) * u }; break; }
    from = c;
  }
  const press = CLICKS.reduce((v, c) => Math.max(v, ramp(t, c.t - 80, c.t) * (1 - ramp(t, c.t, c.t + 140))), 0);
  const seen = Math.max(ramp(t, 3400, 3650) * (1 - ramp(t, CALC, CALC + 160)), ramp(t, BACK + 250, BACK + 450) * (1 - ramp(t, MATCH - 250, MATCH)));
  return { opacity: n(seen), transform: `translate(${n(from.x)} ${n(from.y)}) scale(${n(1 - 0.16 * press)})` };
}

const SMALL = 48 / 70, LEAD = 68;
export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = {}, out = clamp(bo);
  // Going back to the two choices already raises the third question.
  const b = ramp(t, CALC, CALC + 500), c = ramp(t, BACK, BACK + 500), lit = [1 - b, b * (1 - c), c], told = [b, c, 0];
  let y = 113, top = 0, tall = 0;
  ASKS.forEach((q, i) => {
    const u = lit[i], s = SMALL + (1 - SMALL) * u;
    if (i) y += 50 + 22 * Math.max(u, lit[i - 1]);
    const base = y + 49 * s, last = base + (q.lines.length - 1) * LEAD * s, from = y;
    f[`c-q-${i}`] = { transform: `translate(74 ${n(base)}) scale(${Math.round(s * 10000) / 10000})` };
    f[`c-dark-${i}`] = { opacity: n(u) };
    f[`c-gray-${i}`] = { opacity: n(1 - u) };
    f[`c-told-${i}`] = { opacity: n(ramp(told[i], 0.55, 1)), transform: `translate(74 ${n(last + 42)})` };
    y = last + Math.max(42 * told[i], 16 * u);
    top += u * from; tall += u * (y - from + 4);
  });
  f["c-mark"] = { y: n(top), height: n(tall) };

  const show = (k: string, on: number) => { f[k] = { display: on > 0 ? "inline" : "none", opacity: n(on) }; };
  const enter = (k: string, on: number, off: number) => {
    const o = on * (1 - off);
    f[k] = { display: o > 0 ? "inline" : "none", opacity: n(o), transform: `translate(0 ${n(24 * (1 - on) - 14 * off)})` };
  };
  /** What was said gives way, moving up, to what was worked out from it. */
  const said = (k: string, at: number) => { const u = ramp(t, at, at + 340); f[k] = { display: u < 1 ? "inline" : "none", opacity: n(1 - u), transform: `translate(0 ${n(-90 * u)})` }; };

  // 1. Some answers, then the result and its two choices.
  const back = t >= BACK;
  enter("c-one", back ? ramp(t, BACK + 110, BACK + 420) : 1, back ? ramp(t, QUIZ, QUIZ + 220) : ramp(t, CALC, CALC + 220));
  said("c-one-said", RESULT);
  [0, 1, 2].forEach((i) => show(`c-said-${i}`, i ? ramp(t, 100 + i * 620, 380 + i * 620) : 1));
  show("c-result", ramp(t, RESULT + 230, RESULT + 560));
  show("c-buttons", ramp(t, RESULT + 800, RESULT + 1050));
  f["c-calc-on"] = { opacity: n(t < BACK ? ramp(t, OPEN_CALC, OPEN_CALC + 90) : 0) };
  f["c-calc-done"] = { opacity: back ? "1" : "0" };
  f["c-idea-on"] = { opacity: n(ramp(t, OPEN_IDEA, OPEN_IDEA + 90)) };

  // 2. The figures typed in, then how long they last.
  enter("c-two", ramp(t, CALC + 110, CALC + 420), ramp(t, BACK, BACK + 220));
  said("c-two-said", WORKED);
  [0, 1, 2].forEach((i) => show(`c-figure-${i}`, ramp(t, CALC + 400 + i * 360, CALC + 620 + i * 360)));
  show("c-worked", ramp(t, WORKED + 230, WORKED + 520));
  for (let i = 0; i < MONTHS; i++) f[`c-m-${i}`] = { opacity: n(ramp(t, WORKED + 450 + i * 65, WORKED + 630 + i * 65)) };
  f["c-eleven"] = { opacity: n(ramp(t, WORKED + 1150, WORKED + 1400)) };

  // 3. Skills and hours, then the match they lead to.
  enter("c-three", ramp(t, QUIZ + 110, QUIZ + 420), ramp(t, MATCH, MATCH + 220));
  PICKS.forEach((at, i) => { f[`c-pick-${i}`] = { opacity: t >= at ? "1" : "0" }; });
  const come = ramp(t, MATCH + 120, MATCH + 620);
  f["c-match"] = { display: come > 0 ? "inline" : "none", opacity: n(ramp(come, 0, 0.6)), transform: `translate(868 380) scale(${n(0.9 + 0.1 * come)}) translate(-868 -380) translate(0 ${n(-5 * come * out)})` };
  show("c-why", ramp(t, MATCH + 550, MATCH + 850));
  show("c-step", ramp(t, MATCH + 1250, MATCH + 1550));
  f["c-cursor"] = cursor(t);
  return f;
}
