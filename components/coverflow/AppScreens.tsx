import type { CSSProperties } from "react";
import s from "./coverflow.module.css";

// Temporary application screens for the coverflow, drawn in code.
// They show the shape of each application's interface and how it moves.
// No real data, no figures, no screenshots. Each will be replaced by a real
// screen recording (see apps.ts). All are 1280 x 800 (16:10).

const ICE = "#3CC8F5";
const BLUE = "#2F6BFF";
const VIOLET = "#8B7CFF";
const GOLD = "#D4AF58";
const PLAT = "#F4F5F7";
const OK = "#5FBF8F";
const BG = "#0A1426";
const PANEL = "#0E1D35";
const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";

type V = CSSProperties & Record<`--${string}`, string | number>;
const d = (sec: number): V => ({ "--d": `${sec}s` });

function Txt({ x, y, children, size = 14, o = 0.7, c = PLAT, w = 500, anchor }: { x: number; y: number; children: string; size?: number; o?: number; c?: string; w?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} fillOpacity={o} textAnchor={anchor}>
      {children}
    </text>
  );
}
function Sk({ x, y, w, h = 8, o = 0.16, c = PLAT, r = 4 }: { x: number; y: number; w: number; h?: number; o?: number; c?: string; r?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={c} opacity={o} />;
}
function Panel({ x, y, w, h, title }: { x: number; y: number; w: number; h: number; title?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill={PANEL} stroke={PLAT} strokeOpacity="0.06" />
      {title && <Txt x={x + 20} y={y + 32} size={14} o={0.8} w={600}>{title}</Txt>}
    </g>
  );
}

/* ───────────── QYLAT Analytics ───────────── */

/** The overview chart's line, shared with the 3D breakout so the lifted graph is the same data. */
export const ANALYTICS_LINE_D = "M304 380 C 360 360, 380 330, 430 338 S 520 280, 570 300 S 660 240, 720 262 S 820 170, 904 150";
/** Points on that line (segment ends), in the screen's 1280 x 800 coordinates. */
export const ANALYTICS_LINE_POINTS: [number, number][] = [
  [304, 380],
  [430, 338],
  [570, 300],
  [720, 262],
  [904, 150],
];
/** The overview chart's bars: synthetic demonstration values. */
export const ANALYTICS_BAR_BASE = 420;
export const analyticsBar = (i: number) => ({ x: 310 + i * 17.5, w: 11, h: 18 + ((i * 37) % 46) + i * 0.9 });
export const ANALYTICS_BAR_COUNT = 34;

export function AnalyticsScreen() {
  const nav = ["Overview", "Platforms", "Formats", "Themes", "Funnel", "Growth"];
  const bars = Array.from({ length: ANALYTICS_BAR_COUNT }, (_, i) => i);
  const trend = [30, 46, 38, 58, 50, 70, 64, 84, 76, 98];
  const hist = [18, 30, 22, 44, 36, 62, 50, 80, 58, 70, 40, 52];
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of a reporting dashboard">
      <defs>
        <linearGradient id="anA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ICE} stopOpacity="0.38" />
          <stop offset="1" stopColor={ICE} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="anBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ICE} />
          <stop offset="1" stopColor={BLUE} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="anNav" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={ICE} stopOpacity="0.55" />
          <stop offset="1" stopColor={ICE} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="1280" height="800" fill={BG} />
      {/* sidebar */}
      <rect width="250" height="800" fill="#081224" />
      {[0, 1, 2].map((b) => (
        <rect key={b} x={34 + b * 9} y={62 - b * 9} width="6" height={14 + b * 9} rx="1.5" fill={ICE} />
      ))}
      <Txt x={72} y={52} size={22} o={0.95} w={600}>QYLAT</Txt>
      <Txt x={72} y={74} size={16} o={0.75}>Analytics</Txt>
      {nav.map((n, i) => (
        <g key={n}>
          {i === 0 && <rect x="18" y={112} width="214" height="46" rx="10" fill="url(#anNav)" stroke={ICE} strokeOpacity="0.5" />}
          <rect x="38" y={127 + i * 58} width="16" height="16" rx="4" fill="none" stroke={i === 0 ? PLAT : PLAT} strokeOpacity={i === 0 ? 0.95 : 0.55} strokeWidth="1.8" />
          <Txt x={68} y={141 + i * 58} size={16} o={i === 0 ? 0.98 : 0.68}>{n}</Txt>
        </g>
      ))}
      {/* top bar */}
      <Txt x={284} y={72} size={30} o={0.95} w={500}>Overview</Txt>
      <rect x="840" y="40" width="300" height="42" rx="21" fill="#0E1D35" stroke={PLAT} strokeOpacity="0.12" />
      <circle cx="866" cy="61" r="7" fill="none" stroke={PLAT} strokeOpacity="0.6" strokeWidth="1.8" />
      <Txt x={884} y={66} size={14} o={0.5}>Search analytics…</Txt>
      <circle className={s.pulse} cx="1170" cy="61" r="5" fill={OK} />
      <circle cx="1228" cy="61" r="18" fill="#1A2B48" stroke={PLAT} strokeOpacity="0.25" />
      {/* main chart */}
      <Panel x={284} y={110} w={640} h={330} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="304" x2="904" y1={160 + i * 60} y2={160 + i * 60} stroke={PLAT} strokeOpacity="0.05" />
      ))}
      {bars.map((i) => {
        const b = analyticsBar(i);
        return <rect key={i} className={s.growY} style={d(0.2 + i * 0.03)} x={b.x} y={ANALYTICS_BAR_BASE - b.h} width={b.w} height={b.h} rx="2" fill="url(#anBar)" opacity="0.75" />;
      })}
      <path className={s.fadeLate} d="M304 380 C 360 360, 380 330, 430 338 S 520 280, 570 300 S 660 240, 720 262 S 820 170, 904 150 L904 420 L304 420 Z" fill="url(#anA)" />
      <path className={s.draw} pathLength={1} d={ANALYTICS_LINE_D} fill="none" stroke={ICE} strokeWidth="3.5" strokeLinecap="round" />
      <path className={s.draw} pathLength={1} style={{ animationDelay: "0.4s" }} d="M304 396 C 370 380, 420 368, 470 372 S 560 330, 620 344 S 720 300, 790 310 S 870 270, 904 262" fill="none" stroke={BLUE} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
      {/* platform donut */}
      <Panel x={940} y={110} w={300} h={330} />
      {[
        { c: ICE, len: 0.42, off: 0 },
        { c: BLUE, len: 0.27, off: 0.42 },
        { c: VIOLET, len: 0.19, off: 0.69 },
        { c: "#6FE3F5", len: 0.12, off: 0.88 },
      ].map((a, i) => (
        <circle key={i} cx="1050" cy="250" r="62" fill="none" stroke={a.c} strokeWidth="28" pathLength={1} strokeDasharray={`${a.len - 0.01} ${1 - a.len + 0.01}`} strokeDashoffset={-a.off} transform="rotate(-90 1050 250)" className={s.appear} style={d(0.5 + i * 0.2)} />
      ))}
      {["Instagram", "Facebook", "YouTube", "Website"].map((p, i) => (
        <g key={p}>
          <circle cx={1138} cy={204 + i * 30} r="5" fill={[ICE, BLUE, VIOLET, "#6FE3F5"][i]} />
          <Txt x={1150} y={209 + i * 30} size={13} o={0.7}>{p}</Txt>
        </g>
      ))}
      <Sk x={960} y={360} w={260} h={8} o={0.1} />
      <Sk x={960} y={380} w={180} h={8} o={0.08} />
      {/* lower panels */}
      <Panel x={284} y={458} w={300} h={312} title="Trends" />
      {trend.map((h, i) => (
        <rect key={i} className={s.growY} style={d(0.8 + i * 0.08)} x={308 + i * 26} y={740 - h * 2.1} width="16" height={h * 2.1} rx="3" fill="url(#anBar)" />
      ))}
      <Panel x={600} y={458} w={324} h={312} title="Breakdown" />
      {[0.88, 0.66, 0.74, 0.5, 0.38].map((w, i) => (
        <g key={i}>
          <rect x="620" y={516 + i * 44} width="32" height="12" rx="4" fill={PLAT} opacity="0.15" />
          <rect x="664" y={516 + i * 44} width="236" height="12" rx="6" fill={PLAT} opacity="0.06" />
          <rect className={s.growX} style={d(1 + i * 0.12)} x="664" y={516 + i * 44} width={236 * w} height="12" rx="6" fill={i % 2 ? VIOLET : ICE} opacity="0.9" />
        </g>
      ))}
      <Panel x={940} y={458} w={300} h={312} title="Distribution" />
      {hist.map((h, i) => (
        <rect key={i} className={s.growY} style={d(1.1 + i * 0.06)} x={962 + i * 22} y={740 - h * 2.4} width="13" height={h * 2.4} rx="2" fill={i % 3 === 0 ? VIOLET : ICE} opacity="0.85" />
      ))}
    </svg>
  );
}

/* ───────────── IdeaToPlan planning engine ───────────── */

export function PlanningScreen() {
  const answers = ["What do you want to build?", "Who is it for?", "Where will you operate?", "What is your budget?"];
  const steps = ["Intake received", "Market research", "Competitor scan", "Financial model", "Plan drafted", "Quality review"];
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of an intake turning into a business plan">
      <rect width="1280" height="800" fill={BG} />
      <Txt x={40} y={56} size={22} o={0.95} w={600}>Plan builder</Txt>
      <Txt x={40} y={80} size={13} o={0.45}>Intake, research, drafting and review</Txt>

      {/* intake */}
      <Panel x={40} y={110} w={360} h={650} title="Intake" />
      {answers.map((q, i) => (
        <g key={q}>
          <Txt x={60} y={180 + i * 140} size={13} o={0.6}>{q}</Txt>
          <rect x="60" y={194 + i * 140} width="320" height="78" rx="10" fill="none" stroke={PLAT} strokeOpacity="0.12" />
          <rect className={s.growX} style={d(0.3 + i * 0.5)} x="76" y={212 + i * 140} width={230 - i * 20} height="8" rx="4" fill={ICE} opacity="0.8" />
          <rect className={s.growX} style={d(0.5 + i * 0.5)} x="76" y={230 + i * 140} width={160 - i * 14} height="8" rx="4" fill={ICE} opacity="0.5" />
        </g>
      ))}

      {/* pipeline */}
      <Panel x={420} y={110} w={300} h={650} title="Pipeline" />
      <line x1="458" x2="458" y1="178" y2="688" stroke={PLAT} strokeOpacity="0.1" strokeWidth="2" />
      {steps.map((st, i) => {
        const y = 180 + i * 100;
        return (
          <g key={st}>
            <circle cx="458" cy={y} r="13" fill={PANEL} stroke={PLAT} strokeOpacity="0.2" />
            <g className={s.nodeRun} style={d(2.2 + i * 0.9)}>
              <circle cx="458" cy={y} r="13" fill={OK} />
              <path d={`M451 ${y} l5 5 l9 -10`} fill="none" stroke="#08130E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <Txt x={484} y={y + 5} size={14} o={0.8}>{st}</Txt>
            <Sk x={484} y={y + 18} w={120 + ((i * 31) % 60)} h={6} o={0.12} />
          </g>
        );
      })}

      {/* document */}
      <Panel x={740} y={110} w={500} h={650} />
      <rect x="770" y="136" width="440" height="600" rx="6" fill="#F4F5F7" opacity="0.06" />
      <rect className={s.growX} style={d(3)} x="800" y="170" width="260" height="18" rx="5" fill={PLAT} opacity="0.8" />
      <rect className={s.growX} style={d(3.2)} x="800" y="198" width="150" height="8" rx="4" fill={GOLD} opacity="0.85" />
      {[0, 1, 2].map((sec) => {
        const y = 240 + sec * 160;
        const t = 3.8 + sec * 1.6;
        return (
          <g key={sec}>
            <rect className={s.growX} style={d(t)} x="800" y={y} width="120" height="10" rx="4" fill={ICE} opacity="0.9" />
            {[0, 1, 2, 3].map((l) => (
              <rect key={l} className={s.growX} style={d(t + 0.2 + l * 0.15)} x="800" y={y + 24 + l * 16} width={sec === 1 ? 180 - l * 20 : 380 - l * 46} height="6" rx="3" fill={PLAT} opacity="0.35" />
            ))}
            {sec === 1 &&
              [0, 1, 2, 3, 4, 5].map((b) => (
                <rect key={b} className={s.growY} style={d(t + 0.6 + b * 0.12)} x={1010 + b * 26} y={y + 110 - (24 + ((b * 17) % 50))} width="16" height={24 + ((b * 17) % 50)} rx="3" fill={b === 5 ? GOLD : ICE} opacity="0.8" />
              ))}
          </g>
        );
      })}
    </svg>
  );
}

/* ───────────── n8n workflow ───────────── */

const NODES = [
  { id: "hook", label: "Webhook", sub: "Order received", x: 70, y: 330, c: VIOLET },
  { id: "pay", label: "Verify payment", sub: "Stripe", x: 290, y: 330, c: BLUE },
  { id: "research", label: "Research", sub: "Web search", x: 510, y: 200, c: ICE },
  { id: "draft", label: "Draft plan", sub: "Claude API", x: 510, y: 460, c: GOLD },
  { id: "review", label: "Review", sub: "Checks", x: 730, y: 330, c: OK },
  { id: "pdf", label: "Render PDF", sub: "Document", x: 950, y: 230, c: "#6FE3F5" },
  { id: "mail", label: "Send email", sub: "Gmail", x: 950, y: 430, c: GOLD },
];
const EDGES: [string, string, number][] = [
  ["hook", "pay", 0.6],
  ["pay", "research", 1.6],
  ["pay", "draft", 1.6],
  ["research", "review", 3.4],
  ["draft", "review", 3.4],
  ["review", "pdf", 4.8],
  ["review", "mail", 5.8],
];
const NW = 170;
const NH = 74;
const nodeAt = (id: string) => NODES.find((n) => n.id === id)!;
const NODE_DELAY: Record<string, number> = { hook: 0.2, pay: 1.2, research: 2.6, draft: 2.9, review: 4.3, pdf: 5.4, mail: 6.3 };

export function N8nScreen() {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of an automation workflow executing">
      <defs>
        <pattern id="nGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill={PLAT} opacity="0.08" />
        </pattern>
      </defs>
      <rect width="1280" height="800" fill="#081224" />
      <rect width="1280" height="800" fill="url(#nGrid)" />
      {/* toolbar */}
      <rect width="1280" height="64" fill="#0A0F17" />
      <Txt x={32} y={40} size={16} o={0.9} w={600}>Plan pipeline</Txt>
      <rect x="200" y="22" width="64" height="24" rx="12" fill={OK} opacity="0.16" />
      <Txt x={214} y={39} size={11.5} o={0.9} c={OK}>Active</Txt>
      <rect x="1100" y="16" width="150" height="34" rx="8" fill={GOLD} opacity="0.92" />
      <Txt x={1175} y={38} size={13} o={1} c="#1B1405" w={600} anchor="middle">Execute workflow</Txt>

      {/* edges: base, then the execution trace */}
      {EDGES.map(([a, b, t]) => {
        const A = nodeAt(a);
        const B = nodeAt(b);
        const x1 = A.x + NW;
        const y1 = A.y + NH / 2;
        const x2 = B.x;
        const y2 = B.y + NH / 2;
        const mx = (x1 + x2) / 2;
        const path = `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        return (
          <g key={a + b}>
            <path d={path} fill="none" stroke={PLAT} strokeOpacity="0.16" strokeWidth="2" />
            <path className={s.edgeRun} style={d(t)} d={path} pathLength={1} fill="none" stroke={OK} strokeWidth="2.5" />
          </g>
        );
      })}

      {/* nodes */}
      {NODES.map((n) => (
        <g key={n.id}>
          <rect x={n.x} y={n.y} width={NW} height={NH} rx="12" fill="#0E1D35" stroke={n.c} strokeOpacity="0.7" strokeWidth="1.5" />
          <rect x={n.x - 4} y={n.y - 4} width={NW + 8} height={NH + 8} rx="15" fill="none" stroke={n.c} strokeOpacity="0.18" strokeWidth="6" />
          <rect className={s.nodeRun} style={d(NODE_DELAY[n.id])} x={n.x} y={n.y} width={NW} height={NH} rx="12" fill="none" stroke={OK} strokeWidth="2" />
          <rect x={n.x + 14} y={n.y + 18} width="38" height="38" rx="9" fill={n.c} opacity="0.2" />
          <rect x={n.x + 25} y={n.y + 29} width="16" height="16" rx="4" fill={n.c} />
          <Txt x={n.x + 64} y={n.y + 34} size={14} o={0.92} w={600}>{n.label}</Txt>
          <Txt x={n.x + 64} y={n.y + 53} size={11.5} o={0.5}>{n.sub}</Txt>
          <g className={s.nodeRun} style={d(NODE_DELAY[n.id] + 0.5)}>
            <circle cx={n.x + NW - 4} cy={n.y + 4} r="11" fill={OK} />
            <path d={`M${n.x + NW - 9} ${n.y + 4} l3.5 3.5 l6.5 -7`} fill="none" stroke="#08130E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}

      {/* execution log */}
      <rect x="0" y="610" width="1280" height="190" fill="#090E15" />
      <line x1="0" x2="1280" y1="610" y2="610" stroke={PLAT} strokeOpacity="0.08" />
      <Txt x={32} y={642} size={13} o={0.75} w={600}>Execution</Txt>
      {["Webhook", "Verify payment", "Research", "Draft plan", "Review", "Render PDF", "Send email"].map((l, i) => (
        <g key={l} className={s.appear} style={d(0.4 + i * 0.95)}>
          <circle cx={40 + (i % 4) * 300} cy={676 + Math.floor(i / 4) * 34} r="5" fill={OK} />
          <text x={56 + (i % 4) * 300} y={681 + Math.floor(i / 4) * 34} fontFamily="ui-monospace, Menlo, monospace" fontSize="13" fill={PLAT} fillOpacity="0.7">
            {l.toLowerCase().replace(" ", "_")} · success
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ───────────── Media production tooling ───────────── */

export function MediaScreen() {
  const transcript = [0, 1, 2, 3, 4, 5];
  const bars = Array.from({ length: 90 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of a video editor with transcript and timeline">
      <defs>
        <linearGradient id="mdSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8B26A" />
          <stop offset="0.55" stopColor="#8E6E86" />
          <stop offset="1" stopColor="#2B3550" />
        </linearGradient>
        <linearGradient id="mdClipA" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6C5CF0" />
          <stop offset="1" stopColor="#4B3FC0" />
        </linearGradient>
        <linearGradient id="mdClipB" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2E7BFF" />
          <stop offset="1" stopColor="#2459C4" />
        </linearGradient>
        <clipPath id="mdFrame">
          <rect x="470" y="40" width="270" height="420" rx="14" />
        </clipPath>
      </defs>
      <rect width="1280" height="800" fill="#0B1018" />
      {/* media bin */}
      <Panel x={24} y={24} w={300} h={450} title="Footage" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={44 + (i % 2) * 136} y={74 + Math.floor(i / 2) * 128} width="124" height="80" rx="8" fill={i % 2 ? "url(#mdClipB)" : "url(#mdClipA)"} opacity="0.9" />
          <Sk x={44 + (i % 2) * 136} y={162 + Math.floor(i / 2) * 128} w={80} h={6} o={0.22} />
          <g className={s.select} style={d(i * 1.1)}>
            <rect x={44 + (i % 2) * 136} y={74 + Math.floor(i / 2) * 128} width="124" height="80" rx="8" fill="none" stroke={GOLD} strokeWidth="2.5" />
          </g>
        </g>
      ))}
      {/* vertical preview */}
      <rect x="456" y="28" width="298" height="444" rx="20" fill="#05080D" />
      <g clipPath="url(#mdFrame)">
        <rect x="470" y="40" width="270" height="420" fill="url(#mdSky)" />
        <circle cx="660" cy="150" r="34" fill="#FFE3A8" opacity="0.8" />
        <path d="M470 330 L540 270 L590 300 L660 240 L740 300 L740 460 L470 460 Z" fill="#1C2333" />
        <path d="M470 380 L560 340 L640 370 L740 330 L740 460 L470 460 Z" fill="#121826" />
        <rect x="490" y="388" width="230" height="44" rx="10" fill="#000" opacity="0.55" />
        <rect className={s.growX} style={d(0.5)} x="506" y="400" width="198" height="8" rx="4" fill="#FFFFFF" opacity="0.92" />
        <rect className={s.growX} style={d(0.9)} x="506" y="414" width="130" height="8" rx="4" fill={GOLD} opacity="0.95" />
      </g>
      <Txt x={605} y={500} size={12} o={0.5} anchor="middle">9:16 · captions on</Txt>
      {/* transcript */}
      <Panel x={780} y={24} w={476} h={450} title="Transcript" />
      {transcript.map((i) => (
        <g key={i}>
          <text x="800" y={92 + i * 62} fontFamily="ui-monospace, Menlo, monospace" fontSize="11" fill={ICE} fillOpacity="0.7">
            {`00:0${i}.${(i * 4) % 10}0`}
          </text>
          <Sk x={880} y={84 + i * 62} w={330 - ((i * 47) % 120)} h={8} o={0.3} />
          <Sk x={880} y={100 + i * 62} w={200 - ((i * 31) % 80)} h={8} o={0.18} />
          <rect className={s.hiLine} style={d(i * 2)} x="790" y={70 + i * 62} width="456" height="50" rx="8" fill={ICE} fillOpacity="0.13" stroke={ICE} strokeOpacity="0.35" />
        </g>
      ))}
      {/* timeline */}
      <rect x="0" y="500" width="1280" height="300" fill="#090D14" />
      <line x1="0" x2="1280" y1="500" y2="500" stroke={PLAT} strokeOpacity="0.08" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((t) => (
        <g key={t}>
          <line x1={120 + t * 96} x2={120 + t * 96} y1="512" y2="522" stroke={PLAT} strokeOpacity="0.3" />
          <Txt x={124 + t * 96} y={532} size={10} o={0.35}>{`0:${String(t * 5).padStart(2, "0")}`}</Txt>
        </g>
      ))}
      {["V1", "V2", "A1"].map((tr, i) => (
        <Txt key={tr} x={40} y={578 + i * 64} size={12} o={0.5} w={600}>{tr}</Txt>
      ))}
      {[
        [120, 220, "url(#mdClipA)"],
        [346, 180, "url(#mdClipB)"],
        [532, 260, "url(#mdClipA)"],
        [798, 200, "url(#mdClipB)"],
        [1004, 240, "url(#mdClipA)"],
      ].map(([x, w, f], i) => (
        <rect key={i} x={x as number} y="552" width={w as number} height="44" rx="6" fill={f as string} />
      ))}
      <rect x="346" y="616" width="320" height="44" rx="6" fill="#3B4A63" />
      <rect className={s.growX} style={d(0.2)} x="362" y="634" width="200" height="8" rx="4" fill={PLAT} opacity="0.55" />
      {bars.map((i) => {
        const h = 6 + ((i * 53) % 34);
        return <rect key={i} x={120 + i * 12.3} y={712 - h / 2} width="6" height={h} rx="3" fill="#3DDC8F" opacity="0.75" />;
      })}
      <g className={s.playhead} style={{ "--travel": "1100px" } as V}>
        <line x1="120" x2="120" y1="506" y2="760" stroke={GOLD} strokeWidth="2" />
        <path d="M112 504 h16 l-8 9 z" fill={GOLD} />
      </g>
    </svg>
  );
}

/* ───────────── QYLAT website ───────────── */

export function QylatSiteScreen() {
  const options = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of a lifestyle website with a quiz">
      <defs>
        <linearGradient id="qsHero" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2C48D" />
          <stop offset="0.5" stopColor="#C98A6A" />
          <stop offset="1" stopColor="#3C3F5A" />
        </linearGradient>
        <linearGradient id="qsCard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4A6B86" />
          <stop offset="1" stopColor="#24384C" />
        </linearGradient>
      </defs>
      <rect width="1280" height="800" fill="#F7F3EC" />
      {/* nav */}
      <rect width="1280" height="70" fill="#FFFFFF" />
      <rect x="40" y="22" width="150" height="24" rx="6" fill="#1F2A36" opacity="0.85" />
      {["My Story", "Quiz", "Calculator", "Leap Log", "Work With Me"].map((n, i) => (
        <text key={n} x={600 + i * 118} y={42} fontFamily={FONT} fontSize="14" fill="#1F2A36" fillOpacity="0.75">
          {n}
        </text>
      ))}
      {/* hero */}
      <rect x="0" y="70" width="1280" height="420" fill="url(#qsHero)" />
      <circle cx="980" cy="190" r="56" fill="#FFE7B8" opacity="0.85" />
      <path d="M0 400 L180 300 L320 360 L470 270 L640 350 L820 280 L1010 350 L1280 300 L1280 490 L0 490 Z" fill="#2C3149" opacity="0.85" />
      <path d="M0 450 L220 390 L420 430 L640 380 L880 430 L1280 390 L1280 490 L0 490 Z" fill="#1C2035" />
      <rect className={s.growX} style={d(0.2)} x="60" y="170" width="430" height="34" rx="8" fill="#FFFFFF" opacity="0.95" />
      <rect className={s.growX} style={d(0.5)} x="60" y="216" width="320" height="34" rx="8" fill="#FFFFFF" opacity="0.95" />
      <rect className={s.growX} style={d(0.8)} x="60" y="268" width="360" height="12" rx="6" fill="#FFFFFF" opacity="0.7" />
      <rect x="60" y="310" width="190" height="48" rx="24" fill="#1F2A36" />
      <rect x="92" y="330" width="126" height="9" rx="4" fill="#FFFFFF" opacity="0.9" />
      {/* quiz card */}
      <g className={s.appear} style={d(1)}>
        <rect x="760" y="250" width="440" height="320" rx="18" fill="#FFFFFF" />
        <rect x="790" y="280" width="120" height="8" rx="4" fill="#C98A6A" opacity="0.9" />
        <rect x="790" y="302" width="340" height="14" rx="6" fill="#1F2A36" opacity="0.8" />
        <rect x="790" y="324" width="250" height="14" rx="6" fill="#1F2A36" opacity="0.8" />
        {options.map((o) => (
          <g key={o}>
            <rect x="790" y={360 + o * 48} width="380" height="38" rx="10" fill="none" stroke="#1F2A36" strokeOpacity="0.2" />
            <rect x="810" y={375 + o * 48} width={180 + ((o * 41) % 90)} height="8" rx="4" fill="#1F2A36" opacity="0.45" />
            {o === 2 && (
              <g className={s.select} style={d(0)}>
                <rect x="790" y={360 + o * 48} width="380" height="38" rx="10" fill="#C98A6A" opacity="0.16" stroke="#C98A6A" strokeWidth="2" />
                <circle cx="1148" cy={379 + o * 48} r="8" fill="#C98A6A" />
              </g>
            )}
          </g>
        ))}
      </g>
      {/* posts */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className={s.appear} style={d(1.6 + i * 0.25)}>
          <rect x={60 + i * 300} y="600" width="280" height="170" rx="14" fill="#FFFFFF" />
          <rect x={60 + i * 300} y="600" width="280" height="96" rx="14" fill="url(#qsCard)" />
          <rect x={80 + i * 300} y="712" width={200 - i * 14} height="10" rx="5" fill="#1F2A36" opacity="0.75" />
          <rect x={80 + i * 300} y="732" width={140} height="8" rx="4" fill="#1F2A36" opacity="0.35" />
        </g>
      ))}
    </svg>
  );
}
