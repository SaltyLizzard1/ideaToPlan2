import type { CSSProperties } from "react";
import s from "./proto.module.css";

// Temporary illustrations for the prototype's application windows and gauges.
// Pure shapes: no real data, no real screenshots, no figures. Each one stands
// in for a recording (see recordingSlots.ts) until the real walkthrough exists.

const GOLD = "#D4AF58";
const ICE = "#82BDD8";
const PLAT = "#F4F5F7";

type V = CSSProperties & Record<`--${string}`, string | number>;

/** Skeleton text bar. */
function Bar({ x, y, w, h = 6, o = 0.22, c = PLAT, r = 3 }: { x: number; y: number; w: number; h?: number; o?: number; c?: string; r?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={c} opacity={o} />;
}

/* ───────────── Reporting: disagreeing rows get reconciled ───────────── */

export function ReportingScene() {
  const rows = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Illustration: a reporting tool reconciling records">
      <defs>
        <linearGradient id="rpArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ICE} stopOpacity="0.32" />
          <stop offset="1" stopColor={ICE} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rpLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={ICE} />
          <stop offset="1" stopColor={GOLD} />
        </linearGradient>
      </defs>

      {/* rail */}
      <rect x="0" y="0" width="56" height="400" fill="#0B1018" opacity="0.55" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="18" y={28 + i * 40} width="20" height="20" rx="5" fill={i === 1 ? GOLD : PLAT} opacity={i === 1 ? 0.85 : 0.14} />
      ))}

      {/* header */}
      <Bar x={80} y={30} w={150} h={10} o={0.55} />
      <Bar x={80} y={50} w={96} h={6} o={0.2} />
      <g>
        <rect x="516" y="58" width="96" height="30" rx="15" fill="none" stroke={GOLD} strokeOpacity="0.8" />
        <Bar x={536} y={70} w={56} h={6} o={0.75} c={GOLD} />
      </g>

      {/* chart */}
      <rect x="80" y="104" width="320" height="236" rx="10" fill={PLAT} opacity="0.03" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="92" x2="388" y1={140 + i * 50} y2={140 + i * 50} stroke={PLAT} strokeOpacity="0.06" />
      ))}
      <path className={s.chartArea} d="M90 290 C 130 280, 150 240, 190 248 S 250 210, 290 214 S 350 160, 390 150 L390 330 L90 330 Z" fill="url(#rpArea)" />
      <path className={s.chartLine} pathLength={1} d="M90 290 C 130 280, 150 240, 190 248 S 250 210, 290 214 S 350 160, 390 150" fill="none" stroke="url(#rpLine)" strokeWidth="3" strokeLinecap="round" />
      <g className={s.scanLine}>
        <line x1="90" x2="90" y1="116" y2="330" stroke={GOLD} strokeOpacity="0.55" strokeDasharray="3 4" />
        <circle cx="90" cy="120" r="3" fill={GOLD} />
      </g>

      {/* records: pending (dashed ice) resolve to matched (solid gold) */}
      <rect x="420" y="104" width="200" height="236" rx="10" fill={PLAT} opacity="0.03" />
      {rows.map((i) => {
        const y = 128 + i * 42;
        const v: V = { "--rd": `${i * 0.35}s` };
        return (
          <g key={i}>
            <Bar x={436} y={y - 3} w={70 + ((i * 23) % 40)} h={6} o={0.28} />
            <Bar x={436} y={y + 9} w={44} h={4} o={0.12} />
            <g className={s.rowPending} style={v}>
              <circle cx="596" cy={y + 2} r="8" fill="none" stroke={ICE} strokeOpacity="0.75" strokeDasharray="3 3" />
            </g>
            <g className={s.rowDone} style={v}>
              <circle cx="596" cy={y + 2} r="8" fill={GOLD} opacity="0.95" />
              <path d={`M${591} ${y + 2} l3.5 3.5 l6 -7`} fill="none" stroke="#0B1018" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}

      {/* click on the action, then the cursor follows the rows */}
      <circle className={s.clickRipple} cx="560" cy="73" r="10" fill="none" stroke={GOLD} strokeWidth="2" />
      <g className={s.cursor}>
        <path d="M0 0 L0 17 L4.5 13 L8 20.5 L11 19 L7.6 11.8 L13 11.6 Z" fill={PLAT} stroke="#0B1018" strokeWidth="1" />
      </g>
    </svg>
  );
}

/* ───────────── Planning: intake fields become a structured plan ───────────── */

export function PlanningScene() {
  const fields = [0, 1, 2, 3];
  const sections = [0, 1, 2];
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Illustration: answers from an intake form assembling into a business plan">
      <defs>
        <radialGradient id="plDot">
          <stop offset="0" stopColor="#FFF3CF" />
          <stop offset="0.45" stopColor={GOLD} />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* intake */}
      <rect x="28" y="36" width="220" height="328" rx="12" fill={PLAT} opacity="0.035" />
      <Bar x={48} y={60} w={84} h={8} o={0.5} />
      {fields.map((i) => {
        const y = 96 + i * 62;
        const v: V = { "--td": `${0.4 + i * 0.7}s` };
        return (
          <g key={i}>
            <Bar x={48} y={y} w={60} h={5} o={0.22} />
            <rect x="48" y={y + 14} width="180" height="28" rx="7" fill="none" stroke={PLAT} strokeOpacity="0.14" />
            <rect className={s.typeIn} style={v} x="58" y={y + 25} width={90 + ((i * 37) % 60)} height="6" rx="3" fill={ICE} opacity="0.8" />
          </g>
        );
      })}

      {/* flow between them */}
      <path id="plFlow" d="M248 200 C 280 200, 290 170, 318 170" fill="none" stroke={GOLD} strokeOpacity="0.35" strokeDasharray="2 5" />
      <g className={s.particlesAlways}>
        {[0, 0.6, 1.2].map((b) => (
          <circle key={b} r="6" fill="url(#plDot)">
            <animateMotion dur="1.8s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href="#plFlow" />
            </animateMotion>
          </circle>
        ))}
      </g>

      {/* the plan, assembling */}
      <rect x="320" y="20" width="296" height="364" rx="10" fill={PLAT} opacity="0.06" />
      <rect className={s.typeIn} style={{ "--td": "2.3s" } as V} x="344" y="44" width="150" height="12" rx="4" fill={PLAT} opacity="0.75" />
      <rect className={s.typeIn} style={{ "--td": "2.6s" } as V} x="344" y="64" width="96" height="6" rx="3" fill={GOLD} opacity="0.8" />
      {sections.map((i) => {
        const y = 96 + i * 88;
        const base = 3 + i * 0.8;
        return (
          <g key={i}>
            <rect className={s.typeIn} style={{ "--td": `${base}s` } as V} x="344" y={y} width="80" height="7" rx="3" fill={GOLD} opacity="0.85" />
            {[0, 1, 2].map((l) => (
              <rect
                key={l}
                className={s.typeIn}
                style={{ "--td": `${base + 0.25 + l * 0.18}s` } as V}
                x="344"
                y={y + 18 + l * 13}
                width={i === 1 ? 120 - l * 18 : 244 - l * 36}
                height="5"
                rx="2.5"
                fill={PLAT}
                opacity="0.28"
              />
            ))}
            {i === 1 &&
              [0, 1, 2, 3, 4].map((b) => (
                <rect
                  key={b}
                  className={s.growUp}
                  style={{ "--td": `${base + 0.6 + b * 0.12}s` } as V}
                  x={490 + b * 20}
                  y={y + 64 - (14 + ((b * 13) % 30))}
                  width="12"
                  height={14 + ((b * 13) % 30)}
                  rx="2"
                  fill={b === 4 ? GOLD : ICE}
                  opacity="0.75"
                />
              ))}
          </g>
        );
      })}
    </svg>
  );
}

/* ───────────── Footage: a playhead scanning a timeline ───────────── */

export function FootageScene() {
  const frames = Array.from({ length: 8 }, (_, i) => i);
  const bars = Array.from({ length: 44 }, (_, i) => i);
  return (
    <svg viewBox="0 0 640 300" role="img" aria-label="Illustration: a video timeline being scanned for usable clips">
      <defs>
        <linearGradient id="ftSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A3E58" />
          <stop offset="1" stopColor="#152031" />
        </linearGradient>
        <linearGradient id="ftFrame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A5572" />
          <stop offset="1" stopColor="#1C2A3C" />
        </linearGradient>
      </defs>
      <rect x="20" y="18" width="600" height="150" rx="8" fill="url(#ftSky)" />
      <path d="M20 168 L120 104 L190 138 L290 76 L380 130 L460 96 L620 150 L620 168 Z" fill="#0F1824" opacity="0.9" />
      <circle cx="500" cy="62" r="18" fill={GOLD} opacity="0.35" />
      {frames.map((i) => (
        <g key={i}>
          <rect x={20 + i * 76} y="186" width="68" height="46" rx="4" fill="url(#ftFrame)" />
          <rect className={s.frameGlow} style={{ "--fdl": `${(i * 7) / 8}s` } as V} x={20 + i * 76} y="186" width="68" height="46" rx="4" fill="none" stroke={GOLD} strokeWidth="2" />
        </g>
      ))}
      {bars.map((i) => {
        const h = 6 + ((i * 37) % 22);
        return (
          <rect key={i} className={s.wave} style={{ "--wd": `${(i % 11) * 0.12}s` } as V} x={22 + i * 13.6} y={266 - h / 2} width="6" height={h} rx="3" fill={ICE} opacity="0.55" />
        );
      })}
      <g className={s.playhead}>
        <line x1="40" x2="40" y1="180" y2="290" stroke={GOLD} strokeWidth="2" />
        <path d="M34 178 h12 l-6 7 z" fill={GOLD} />
      </g>
    </svg>
  );
}

/* ───────────── Gauge: three systems come into agreement ───────────── */

export function Gauge() {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  const arcs = [
    { r: 70, c: GOLD, end: 0.06, d: "0s", w: 5 },
    { r: 57, c: ICE, end: 0.16, d: "0.35s", w: 4 },
    { r: 45, c: PLAT, end: 0.28, d: "0.7s", w: 3 },
  ];
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="Illustration: three data sources coming into agreement">
      <defs>
        <radialGradient id="ggDisc" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#24344A" stopOpacity="0.95" />
          <stop offset="1" stopColor="#0E1520" stopOpacity="0.92" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#ggDisc)" stroke={PLAT} strokeOpacity="0.1" />
      <g className={s.gaugeTicks}>
        {ticks.map((i) => (
          <line
            key={i}
            x1="100"
            y1="7"
            x2="100"
            y2={i % 6 === 0 ? 15 : 11}
            stroke={i % 6 === 0 ? GOLD : PLAT}
            strokeOpacity={i % 6 === 0 ? 0.7 : 0.2}
            strokeWidth="1"
            transform={`rotate(${i * 5} 100 100)`}
          />
        ))}
      </g>
      <g className={s.gaugeTicksReverse}>
        <circle cx="100" cy="100" r="82" fill="none" stroke={ICE} strokeOpacity="0.25" strokeDasharray="1 6" />
      </g>
      {arcs.map((a) => (
        <g key={a.r} transform="rotate(-90 100 100)">
          <circle cx="100" cy="100" r={a.r} fill="none" stroke={PLAT} strokeOpacity="0.06" strokeWidth={a.w} />
          <circle
            className={s.arc}
            style={{ "--arc-end": a.end, "--ad": a.d } as V}
            cx="100"
            cy="100"
            r={a.r}
            pathLength={1}
            fill="none"
            stroke={a.c}
            strokeWidth={a.w}
            strokeLinecap="round"
          />
        </g>
      ))}
      <path className={s.check} pathLength={1} d="M87 92 l9 9 l18 -20" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text className={s.gaugeLabel} x="100" y="122" textAnchor="middle" fontSize="6.5" letterSpacing="2" fill={PLAT} fillOpacity="0.7" fontFamily="system-ui, sans-serif">
        IN SYNC
      </text>
    </svg>
  );
}

/* ───────────── Pipeline log ───────────── */

const LOG_LINES: [string, string][] = [
  ["sources.fetch", "ok"],
  ["clicks.classify", "ok"],
  ["snapshots.latest", "ok"],
  ["totals.reconcile", "ok"],
];

export function PipelineLog() {
  return (
    <div className={s.log} aria-label="Illustration: a data pipeline running its steps">
      <div className={s.logReveal}>
        {LOG_LINES.map(([step, status]) => (
          <div key={step} className={s.logLine}>
            <span>
              <span className={s.logPrompt}>›</span>
              {step}
            </span>
            <b>{status}</b>
          </div>
        ))}
      </div>
      <div>
        <span className={s.logPrompt}>›</span>
        <span className={s.caret} />
      </div>
    </div>
  );
}
