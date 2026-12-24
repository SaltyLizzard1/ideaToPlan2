import { box, depth } from "@/components/automation/engine";

// The Leap Runway Calculator from quityourlifeandtravel.com: its own default
// costs, buffers and month-by-month formula (components/LeapCalculator.tsx in
// the QYLAT repository, read December 2026). The savings figure and the two
// changes are an example, labelled as one. Every number shown is computed here.

const MONTHLY = { rent: 280, electric: 85, internet: 20, phone: 20, groceries: 200, dining: 200, transport: 145, coworking: 60, entertainment: 300, laundry: 40, misc: 100, insurance: 180 };
const SETUP = 450 + 150 + 75 + 100 + 150 + 800 + 400 + 0 + 75 + 150;
const MONTHLY_BUFFER = 20, SETUP_BUFFER = 25;
export const SAVINGS = 20000;

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
const buffered = (n: number, pct: number) => n + Math.round((n * pct) / 100);
export function runway(change: Partial<typeof MONTHLY>) {
  const items = { ...MONTHLY, ...change }, monthly = buffered(sum(items), MONTHLY_BUFFER), arrival = buffered(SETUP, SETUP_BUFFER);
  let left = SAVINGS - arrival, months = 0;
  while (left > 0 && months < 60) { left -= monthly; months += 1; }
  return { items, monthly, arrival, net: SAVINGS - arrival, months };
}
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** The rows shown; the remaining lines are one row, so the total still adds up. */
export const ROWS: { id: "rent" | "groceries" | "dining" | "entertainment"; label: string }[] = [
  { id: "rent", label: "Rent" }, { id: "groceries", label: "Groceries" }, { id: "dining", label: "Dining out" }, { id: "entertainment", label: "Entertainment" },
];
export const OTHERS = Object.keys(MONTHLY).length - ROWS.length;
export const othersTotal = sum(MONTHLY) - ROWS.reduce((a, r) => a + MONTHLY[r.id], 0);

/* ───── The demonstration ───── */
const START = 1250, SECOND = 2450, STEP = 170;
/** Each change is typed down in steps of fifty. */
const typed = (t: number, from: number, a: number, b: number) => Math.max(b, a - 50 * Math.max(0, Math.floor((t - from) / STEP) + 1) * (t >= from ? 1 : 0));
export const DEMO_MS = 3900;
const BEFORE = runway({});

export const MONTHS = 24;
export const CELL = { w: 41, h: 58, gap: 8, x: 640, y: 372 };
const cell = (i: number) => ({ x: CELL.x + (i % 12) * (CELL.w + CELL.gap), y: CELL.y + Math.floor(i / 12) * (CELL.h + 22) });
export const CELLS = Array.from({ length: MONTHS }, (_, i) => cell(i));

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const n = (v: number) => String(Math.round(v * 100) / 100);
/** When month `m` is first covered, so its block can rise from then. */
const REACHED = CELLS.map((_, i) => {
  if (i < BEFORE.months) return 120 + i * 85;
  for (let t = START; t <= DEMO_MS; t += 10) if (at(t).months > i) return t;
  return 1e9; // not reached in this example
});
function at(t: number) { return runway({ entertainment: typed(t, START, 300, 100), dining: typed(t, SECOND, 200, 100) }); }
export const BASE = BEFORE.months;

type Attrs = Record<string, string>;
export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = {}, now = at(t);
  const editing = [["entertainment", START, START + 900], ["dining", SECOND, SECOND + 700]] as const;
  for (const r of ROWS) {
    f[`${r.id}-value`] = { text: usd(now.items[r.id]) };
    const e = editing.find((k) => k[0] === r.id);
    f[`${r.id}-focus`] = { opacity: n(e ? ramp(t, e[1] - 220, e[1] - 60) * (1 - ramp(t, e[2], e[2] + 260)) : 0) };
  }
  f.monthly = { text: usd(now.monthly) };
  f.months = { text: String(now.months) };
  const gained = now.months - BEFORE.months;
  f.gain = { text: `${gained} more month${gained === 1 ? "" : "s"}`, opacity: n(gained > 0 ? 1 : 0) };
  const lifted = clamp(bo);
  CELLS.forEach(({ x, y }, i) => {
    const up = ramp(t, REACHED[i], REACHED[i] + 340), out = Math.min(up, clamp(lifted * 1.5 - (i % 12) * 0.03));
    const dx = 13 * out, dy = 10.3 * out;
    f[`m${i}`] = { "fill-opacity": n(up), transform: `translate(${n(x + dx)} ${n(y + dy)})` };
    f[`s${i}`] = { d: out > 0.01 ? depth(x, y, CELL.w, CELL.h, dx, dy) : "M0 0", "fill-opacity": n(up) };
    f[`h${i}`] = { d: out > 0.01 ? box(x + dx * 1.6, y + dy * 1.9, CELL.w, CELL.h) : "M0 0" };
    f[`n${i}`] = { fill: up > 0.5 ? "#2D1A00" : "#8C907F", transform: `translate(${n(x + dx)} ${n(y + dy)})` };
  });
  return f;
}
