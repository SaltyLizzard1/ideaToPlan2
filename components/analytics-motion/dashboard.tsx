import { Funnel, Images, LayoutDashboard, Share2, Tags, TrendingUp } from "lucide-react";
import { PLATFORMS, tone } from "@/components/carousel-refined/analyticsData";
import { heightsOf, people, platformTotals, shares } from "./sequence";

// The parts of the live dashboard that follow the bars. Each is drawn twice from
// the same functions: in the screen at rest, and in the raised layer that moves.

const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
const INK = "#F4F5F7";
const T = ({ x, y, size, o = 0.8, w = 500, anchor, data, children }: { x: number; y: number; size: number; o?: number; w?: number; anchor?: "middle" | "end"; data?: string; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={INK} fillOpacity={o} textAnchor={anchor} style={{ fontVariantNumeric: "tabular-nums" }} {...(data ? { "data-v": data } : {})}>{children}</text>
);

/* ───── Navigation: still, with one clear icon each ───── */
const NAV = [["Overview", LayoutDashboard], ["Platforms", Share2], ["Formats", Images], ["Themes", Tags], ["Funnel", Funnel], ["Growth", TrendingUp]] as const;
export function NavIcons() {
  return (
    <g>
      <rect x="18" y={112} width="214" height="46" rx="10" fill="url(#rfNav)" stroke="#3CC8F5" strokeOpacity="0.5" />
      {NAV.map(([name, Icon], i) => (
        <g key={name}>
          <Icon x={34} y={123 + i * 58} width={24} height={24} color={i ? "#C9D6E8" : "#FFFFFF"} strokeWidth={2} />
          <T x={72} y={141 + i * 58} size={17} o={i ? 0.8 : 1}>{name}</T>
        </g>
      ))}
    </g>
  );
}

/** Raised copies are given the screen's colours directly: a filter would be recomputed at every update. */
type Ink = (color: string) => string;
const flat: Ink = (c) => c;

/* ───── Share of the latest week ───── */
export const RING = { x: 1090, y: 222, r: 55, w: 24 };
const GAP = 0.013;
export const arc = (part: number) => `${Math.max(0, part - GAP).toFixed(4)} ${(1 - part + GAP).toFixed(4)}`;

export const ShareGround = () => (
  <g>
    <rect x="940" y="110" width="300" height="330" rx="14" fill="#0E1D35" stroke={INK} strokeOpacity="0.06" />
    <T x={960} y={142} size={16} o={0.92} w={600}>Share by platform</T>
    {PLATFORMS.map((p, i) => (
      <g key={p.name}>
        <rect x="968" y={325 + i * 26} width="12" height="12" rx="3" fill={p.color} />
        <T x={990} y={336 + i * 26} size={15} o={0.85}>{p.name}</T>
      </g>
    ))}
  </g>
);
export const SharePercents = ({ h }: { h: number[] }) => <g>{shares(h).percents.map((v, i) => <T key={i} data={`share${i}`} x={1124} y={336 + i * 26} size={16} o={0.95} w={600} anchor="end">{`${v}%`}</T>)}</g>;
/** The ring's drawn thickness, from its foot to its face, leaning the way the bars do. */
const EDGE = [[-7.5, -6, -0.62], [-5, -4, -0.58], [-2.5, -2, -0.54]];
/**
 * Always begins at twelve o'clock: parts grow and shrink, the ring never turns.
 * It looks raised but never rises: the edge is part of the drawing, so the
 * circle cannot slide and there is no second layer to flicker.
 */
export function Ring({ h, ink = flat }: { h: number[]; ink?: Ink }) {
  const { parts } = shares(h);
  const ring = (dx: number, dy: number, shade: number) => (
    <g key={dx} transform={`translate(${dx} ${dy})`}>
      {PLATFORMS.map((p, i) => (
        <circle key={p.name} data-arc cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke={ink(shade ? tone(p.color, shade) : p.color)} strokeWidth={RING.w} pathLength={1} strokeDasharray={arc(parts[i])} strokeDashoffset={-parts.slice(0, i).reduce((a, b) => a + b, 0)} transform={`rotate(-90 ${RING.x} ${RING.y})`} />
      ))}
    </g>
  );
  return (
    <g>
      {[[34, 0.12], [29, 0.2], [24, 0.3]].map(([w, o]) => <circle key={w} cx={RING.x + 3} cy={RING.y + 5} r={RING.r} fill="none" stroke="#02060F" strokeOpacity={o} strokeWidth={w} />)}
      {EDGE.map(([dx, dy, shade]) => ring(dx, dy, shade))}
      {ring(0, 0, 0)}
    </g>
  );
}
export const RingCentre = ({ h }: { h: number[] }) => (
  <g>
    <T data="centre" x={RING.x} y={RING.y + 4} size={21} o={1} w={600} anchor="middle">{people(h.slice(16).reduce((a, b) => a + b, 0))}</T>
    <T x={RING.x} y={RING.y + 21} size={12} o={0.7} anchor="middle">Week 5</T>
  </g>
);

/* ───── Five-week totals ───── */
const LONG = 134;
/** Bar length as a part of a fixed scale of 5,500 people. */
export const reach = (total: number) => Math.min(1, total / 550);
/** Raised, it covers only the values underneath: the label at the foot of the screen must stay readable on a phone. */
export const BreakdownGround = ({ raised = false }) => (
  <g>
    {raised ? <rect x="612" y="512" width="300" height="194" fill="#0E1D35" /> : <rect x="600" y="458" width="324" height="312" rx="14" fill="#0E1D35" stroke={INK} strokeOpacity="0.06" />}
    {!raised && <T x={620} y={490} size={16} o={0.92} w={600}>Five-week total</T>}
    {PLATFORMS.map((p, i) => (
      <g key={p.name}>
        <T x={620} y={536 + i * 52} size={15} o={0.85}>{p.name}</T>
        <rect x="706" y={524 + i * 52} width={LONG} height="13" rx="3" fill={INK} opacity="0.06" />
      </g>
    ))}
  </g>
);
export function Breakdown({ h, ink = flat }: { h: number[]; ink?: Ink }) {
  return (
    <g>
      {platformTotals(h).map((v, i) => (
        <g key={i}>
          <rect data-reach x="706" y={524 + i * 52} width={(LONG * reach(v)).toFixed(1)} height="13" rx="3" fill={ink(PLATFORMS[i].color)} />
          <T data={`total${i}`} x={904} y={537 + i * 52} size={16} o={0.95} w={600} anchor="end">{people(v)}</T>
        </g>
      ))}
    </g>
  );
}

/**
 * Writes the data into a raised copy of these parts. The donut's segments and
 * the total bars follow the chart smoothly. Every printed number changes at one
 * moment, when the bars have landed: counting along with them reads as flicker.
 */
export function followBars(root: HTMLElement) {
  const texts = new Map([...root.querySelectorAll<SVGTextElement>("[data-v]")].map((e) => [e.dataset.v!, e]));
  const total = root.querySelector("[data-total]")!.firstElementChild!;
  const arcs = [...root.querySelectorAll("[data-arc]")];
  const reaches = [...root.querySelectorAll("[data-reach]")];
  const drawn = new Map<Element, string>();
  const set = (e: Element | undefined, name: string, v: string) => {
    if (!e || drawn.get(e) === v) return;
    drawn.set(e, v);
    e.setAttribute(name, v);
  };
  let shown = NaN;
  return (h: number[], landed: number) => {
    // Four segments in the face and in each step of its edge.
    const { parts } = shares(h);
    const starts = parts.map((_, i) => parts.slice(0, i).reduce((x, y) => x + y, 0));
    arcs.forEach((e, n) => {
      const next = `${arc(parts[n % 4])}|${(-starts[n % 4]).toFixed(4)}`;
      if (drawn.get(e) === next) return;
      drawn.set(e, next);
      e.setAttribute("stroke-dasharray", arc(parts[n % 4]));
      e.setAttribute("stroke-dashoffset", (-starts[n % 4]).toFixed(4));
    });
    platformTotals(h).forEach((v, i) => set(reaches[i], "width", (LONG * reach(v)).toFixed(1)));
    if (landed === shown) return;
    shown = landed;
    const at = heightsOf(landed);
    shares(at).percents.forEach((v, i) => { texts.get(`share${i}`)!.textContent = `${v}%`; });
    platformTotals(at).forEach((v, i) => { texts.get(`total${i}`)!.textContent = people(v); });
    total.textContent = texts.get("centre")!.textContent = people(at[16] + at[17] + at[18] + at[19]);
  };
}
