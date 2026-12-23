import type { CSSProperties, ReactNode } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import r from "./refined.module.css";
import { BAR_W, BASE, barX, DEPTH, FULL, lastTotal, NEUTRAL, PLATFORMS, screenTone, SETS, tone, totalPath, weekMid } from "./analyticsData";

type V = CSSProperties & Record<`--${string}`, string | number>;
const PLAT = "#F4F5F7";
const PANEL = "#0E1D35";
const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;

function T({ x, y, children, size = 14, o = 0.75, c = PLAT, w = 500, anchor }: { x: number; y: number; children: string; size?: number; o?: number; c?: string; w?: number; anchor?: "middle" | "end" }) {
  return <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} fillOpacity={o} textAnchor={anchor}>{children}</text>;
}
const Panel = ({ x, y, w, h, title }: { x: number; y: number; w: number; h: number; title?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="14" fill={PANEL} stroke={PLAT} strokeOpacity="0.06" />
    {title && <T x={x + 20} y={y + 32} o={0.85} w={600}>{title}</T>}
  </g>
);

/** The main chart without its bars. Drawn in the screen, and again behind the raised bars. */
function ChartGround({ set }: { set: number }) {
  const [lx, ly] = lastTotal(set);
  const path = totalPath(set);
  return (
    <g>
      <Panel x={284} y={110} w={640} h={330} />
      <T x={304} y={142} size={16} o={0.92} w={600}>Audience by platform</T>
      <T x={904} y={142} size={14} o={0.95} c="#E8D3A3" anchor="end">Synthetic demonstration data</T>
      {[0, 1, 2, 3].map((i) => <line key={i} x1="304" x2="904" y1={BASE - i * 45} y2={BASE - i * 45} stroke={PLAT} strokeOpacity={i ? 0.05 : 0.16} />)}
      <path className={r.total} d={path} style={{ d: `path("${path}")` } as CSSProperties} fill="none" stroke="#DCE8F4" strokeOpacity="0.85" strokeWidth="2.5" strokeLinecap="round" />
      <g className={r.totalEnd} style={{ transform: `translate(${lx}px, ${ly}px)` }}>
        <circle r="4.5" fill="#DCE8F4" />
        <T x={12} y={5} size={13} o={0.75}>Total</T>
      </g>
      {[0, 1, 2, 3, 4].map((w) => <T key={w} x={weekMid(w)} y={BASE + 23} size={13} o={0.55} anchor="middle">{`Week ${w + 1}`}</T>)}
    </g>
  );
}

/** The Analytics screen, recolored so that every color stands for one platform. */
export function AnalyticsScreenRefined({ set, chart, nav: navigation, share, breakdown }: { set: number; chart?: ReactNode; nav?: ReactNode; share?: ReactNode; breakdown?: ReactNode }) {
  const nav = ["Overview", "Platforms", "Formats", "Themes", "Funnel", "Growth"];
  const trend = [30, 46, 38, 58, 50, 70, 64, 84, 76, 98];
  const hist = [18, 30, 22, 44, 36, 62, 50, 80, 58, 70, 40, 52];
  // Where each platform's part of the ring starts, with a sliver of space between parts.
  const starts = PLATFORMS.map((_, i) => PLATFORMS.slice(0, i).reduce((a, p) => a + p.share, 0));
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Illustration of a reporting dashboard: weekly audience for four platforms, synthetic data">
      <defs>
        {PLATFORMS.map((p, i) => (
          <linearGradient key={p.name} id={`rfBar${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.color} /><stop offset="1" stopColor={tone(p.color, -0.3)} /></linearGradient>
        ))}
        <linearGradient id="rfNav" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3CC8F5" stopOpacity="0.55" /><stop offset="1" stopColor="#3CC8F5" stopOpacity="0.15" /></linearGradient>
      </defs>
      <rect width="1280" height="800" fill="#0A1426" />
      <rect width="250" height="800" fill="#081224" />
      {[0, 1, 2].map((b) => <rect key={b} x={34 + b * 9} y={62 - b * 9} width="6" height={14 + b * 9} rx="1.5" fill="#3CC8F5" />)}
      <T x={72} y={52} size={22} o={0.95} w={600}>QYLAT</T>
      <T x={72} y={74} size={16}>Analytics</T>
      {navigation ?? nav.map((n, i) => (
        <g key={n}>
          {i === 0 && <rect x="18" y={112} width="214" height="46" rx="10" fill="url(#rfNav)" stroke="#3CC8F5" strokeOpacity="0.5" />}
          <rect x="38" y={127 + i * 58} width="16" height="16" rx="4" fill="none" stroke={PLAT} strokeOpacity={i === 0 ? 0.95 : 0.55} strokeWidth="1.8" />
          <T x={68} y={141 + i * 58} size={16} o={i === 0 ? 0.98 : 0.68}>{n}</T>
        </g>
      ))}
      <T x={284} y={72} size={30} o={0.95}>Overview</T>
      <rect x="840" y="40" width="300" height="42" rx="21" fill={PANEL} stroke={PLAT} strokeOpacity="0.12" />
      <circle cx="866" cy="61" r="7" fill="none" stroke={PLAT} strokeOpacity="0.6" strokeWidth="1.8" />
      <T x={884} y={66} o={0.5}>Search analytics…</T>
      <circle cx="1170" cy="61" r="5" fill="#5FBF8F" />
      <circle cx="1228" cy="61" r="18" fill="#1A2B48" stroke={PLAT} strokeOpacity="0.25" />

      {chart ?? <><ChartGround set={set} />
      {SETS[set].map((week, w) => week.map((h, p) => <rect key={`${w}-${p}`} x={barX(w, p)} y={BASE - h} width={BAR_W} height={h} fill={`url(#rfBar${p})`} />))}</>}

      {share ?? <><Panel x={940} y={110} w={300} h={330} title="Share by platform" />
      {PLATFORMS.map((p, i) => (
        <circle key={p.name} cx="1090" cy="238" r="58" fill="none" stroke={p.color} strokeWidth="24" pathLength={1} strokeDasharray={`${p.share - 0.012} ${1 - p.share + 0.012}`} strokeDashoffset={-starts[i]} transform="rotate(-90 1090 238)" />
      ))}
      {PLATFORMS.map((p, i) => (
        <g key={p.name}>
          <rect x={972 + (i % 2) * 130} y={349 + Math.floor(i / 2) * 34} width="12" height="12" rx="3" fill={p.color} />
          <T x={992 + (i % 2) * 130} y={360 + Math.floor(i / 2) * 34} size={15} o={0.85}>{p.name}</T>
        </g>
      ))}</>}

      <Panel x={284} y={458} w={300} h={312} title="Trends" />
      {trend.map((h, i) => <rect key={i} x={308 + i * 26} y={740 - h * 2.1} width="15" height={h * 2.1} rx="2" fill={NEUTRAL} opacity={0.6 + i * 0.04} />)}
      {breakdown ?? <><Panel x={600} y={458} w={324} h={312} title="Breakdown" />
      {PLATFORMS.map((p, i) => (
        <g key={p.name}>
          <T x={620} y={528 + i * 56} size={14}>{p.name}</T>
          <rect x="706" y={517 + i * 56} width="196" height="12" rx="6" fill={PLAT} opacity="0.06" />
          <rect x="706" y={517 + i * 56} width={196 * (0.34 + p.share * 1.45)} height="12" rx="6" fill={p.color} />
        </g>
      ))}</>}
      <Panel x={940} y={458} w={300} h={312} title="Distribution" />
      {hist.map((h, i) => <rect key={i} x={962 + i * 22} y={740 - h * 2.4} width="13" height={h * 2.4} rx="2" fill={NEUTRAL} opacity="0.85" />)}
    </svg>
  );
}

const BARS = SETS[0].flatMap((week, w) => week.map((_, p) => ({ w, p })));

/**
 * Twenty bars rise straight out of their own positions by the same small depth,
 * so height alone carries the value and neighbours never touch. Mid-hold the
 * data refreshes once; everything is then still until the bars go back in.
 */
export function AnalyticsBreakoutRefined({ set }: { set: number }) {
  return (
    <div className={d.breakout} aria-hidden="true">
      <svg viewBox="0 0 1280 800" className={r.ground}><ChartGround set={set} /></svg>
      {BARS.map(({ w, p }) => {
        const c = screenTone(PLATFORMS[p].color);
        const style: V = {
          left: X(barX(w, p)), top: Y(BASE - FULL), width: X(BAR_W), height: Y(FULL),
          transform: `scaleY(${(SETS[set][w][p] / FULL).toFixed(4)})`, transitionDelay: `${w * 90 + p * 35}ms`,
          "--dz": `calc(var(--u) * var(--deep, 1) * ${DEPTH}px)`, "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${(w * 0.105 + p * 0.02).toFixed(3)}), 1)`,
        };
        return (
          <div key={`${w}-${p}`} className={`${d.col} ${r.bar}`} style={style}>
            <span className={r.contact} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${tone(c, -0.6)}, ${tone(c, -0.38)})` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${tone(c, 0.1)}, ${tone(c, 0.45)})` }} />
            <span className={`${d.colCap} ${r.cap}`} style={{ background: `linear-gradient(180deg, ${c}, ${screenTone(tone(PLATFORMS[p].color, -0.3))})` }} />
          </div>
        );
      })}
    </div>
  );
}
