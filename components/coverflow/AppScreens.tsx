import type { CSSProperties } from "react";
import s from "./coverflow.module.css";

// Temporary application screens for the coverflow, drawn in code.
// They show the shape of each application's interface and how it moves.
// No real data, no figures, no screenshots. Each will be replaced by a real
// screen recording (see apps.ts). All are 1280 x 800 (16:10).

const ICE = "#82BDD8";
const GOLD = "#D4AF58";
const PLAT = "#F4F5F7";
const OK = "#5FBF8F";
const BG = "#0D141F";
const PANEL = "#131D2B";
const FONT = "Sora Variable, Inter, system-ui, sans-serif";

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

export function AnalyticsScreen() {
  const nav = ["Overview", "Platforms", "Formats", "Themes", "Funnel", "Growth", "Audience", "Posts"];
  const rows = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Placeholder illustration of a reporting dashboard">
      <defs>
        <linearGradient id="anA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ICE} stopOpacity="0.35" />
          <stop offset="1" stopColor={ICE} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="anThumb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B5674" />
          <stop offset="1" stopColor="#1A2738" />
        </linearGradient>
      </defs>
      <rect width="1280" height="800" fill={BG} />
      {/* sidebar */}
      <rect width="220" height="800" fill="#0A1019" />
      <rect x="28" y="30" width="30" height="30" rx="8" fill={ICE} opacity="0.9" />
      <Txt x={70} y={51} size={15} o={0.9} w={600}>Analytics</Txt>
      {nav.map((n, i) => (
        <g key={n}>
          {i === 0 && <rect x="16" y={94 + i * 44} width="188" height="36" rx="9" fill={ICE} opacity="0.12" />}
          <rect x="32" y={106 + i * 44} width="12" height="12" rx="3" fill={i === 0 ? ICE : PLAT} opacity={i === 0 ? 0.9 : 0.25} />
          <Txt x={56} y={117 + i * 44} size={13.5} o={i === 0 ? 0.95 : 0.5}>{n}</Txt>
        </g>
      ))}
      {/* top bar */}
      <Txt x={252} y={58} size={24} o={0.95} w={600}>Overview</Txt>
      <rect x="840" y="34" width="118" height="34" rx="17" fill={PLAT} opacity="0.05" stroke={PLAT} strokeOpacity="0.1" />
      <Txt x={858} y={56} size={12.5} o={0.6}>Last 30 days</Txt>
      <rect x="972" y="34" width="118" height="34" rx="17" fill={PLAT} opacity="0.05" stroke={PLAT} strokeOpacity="0.1" />
      <Txt x={990} y={56} size={12.5} o={0.6}>All platforms</Txt>
      <circle className={s.pulse} cx="1118" cy="51" r="5" fill={OK} />
      <Txt x={1130} y={56} size={12.5} o={0.6}>Synced</Txt>
      {/* metric tiles: labels only, values are skeletons */}
      {["Views", "Reach", "Human clicks", "Sessions"].map((label, i) => (
        <g key={label}>
          <Panel x={252 + i * 248} y={92} w={232} h={104} />
          <Txt x={272 + i * 248} y={124} size={12.5} o={0.55}>{label}</Txt>
          <rect className={s.growX} style={d(0.3 + i * 0.15)} x={272 + i * 248} y={140} width={96 + ((i * 29) % 40)} height="22" rx="5" fill={i === 2 ? ICE : PLAT} opacity={i === 2 ? 0.75 : 0.5} />
          <Sk x={272 + i * 248} y={172} w={70} h={6} o={0.14} />
        </g>
      ))}
      {/* main chart */}
      <Panel x={252} y={214} w={640} h={330} title="Views over time" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="272" x2="872" y1={300 + i * 56} y2={300 + i * 56} stroke={PLAT} strokeOpacity="0.05" />
      ))}
      <path className={s.fadeLate} d="M272 470 C 330 460, 360 420, 410 430 S 500 380, 560 392 S 660 330, 720 340 S 820 280, 872 270 L872 524 L272 524 Z" fill="url(#anA)" />
      <path className={s.draw} pathLength={1} d="M272 470 C 330 460, 360 420, 410 430 S 500 380, 560 392 S 660 330, 720 340 S 820 280, 872 270" fill="none" stroke={ICE} strokeWidth="3" strokeLinecap="round" />
      <path className={s.draw} pathLength={1} style={{ animationDelay: "0.4s" }} d="M272 500 C 340 496, 380 480, 430 482 S 530 450, 590 456 S 690 420, 760 424 S 840 400, 872 396" fill="none" stroke={GOLD} strokeWidth="2" strokeDasharray="1" strokeLinecap="round" opacity="0.8" />
      {/* platform split */}
      <Panel x={910} y={214} w={322} h={330} title="By platform" />
      {[
        { c: ICE, len: 0.42, off: 0 },
        { c: GOLD, len: 0.27, off: 0.42 },
        { c: "#5E86A8", len: 0.19, off: 0.69 },
        { c: "#9AA7B8", len: 0.12, off: 0.88 },
      ].map((a, i) => (
        <circle
          key={i}
          cx="1071"
          cy="384"
          r="78"
          fill="none"
          stroke={a.c}
          strokeWidth="20"
          pathLength={1}
          strokeDasharray={`${a.len - 0.012} ${1 - a.len + 0.012}`}
          strokeDashoffset={-a.off}
          transform="rotate(-90 1071 384)"
          className={s.appear}
          style={d(0.6 + i * 0.2)}
        />
      ))}
      {["Instagram", "Facebook", "YouTube", "Website"].map((p, i) => (
        <g key={p}>
          <rect x={932 + (i % 2) * 150} y={492 + Math.floor(i / 2) * 24} width="10" height="10" rx="2" fill={[ICE, GOLD, "#5E86A8", "#9AA7B8"][i]} />
          <Txt x={950 + (i % 2) * 150} y={501 + Math.floor(i / 2) * 24} size={12} o={0.6}>{p}</Txt>
        </g>
      ))}
      {/* top content */}
      <Panel x={252} y={562} w={980} h={210} title="Top content" />
      {rows.slice(0, 4).map((i) => (
        <g key={i} className={s.appear} style={d(1 + i * 0.25)}>
          <rect x="272" y={612 + i * 38} width="44" height="30" rx="5" fill="url(#anThumb)" />
          <Sk x={332} y={618 + i * 38} w={220 - i * 18} h={8} o={0.32} />
          <Sk x={332} y={632 + i * 38} w={90} h={6} o={0.14} />
          <rect x="640" y={622 + i * 38} width="420" height="8" rx="4" fill={PLAT} opacity="0.06" />
          <rect className={s.growX} style={d(1.2 + i * 0.25)} x="640" y={622 + i * 38} width={380 - i * 70} height="8" rx="4" fill={i === 0 ? GOLD : ICE} opacity="0.8" />
        </g>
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
  { id: "hook", label: "Webhook", sub: "Order received", x: 70, y: 330, c: "#E28B5F" },
  { id: "pay", label: "Verify payment", sub: "Stripe", x: 290, y: 330, c: "#7A73E8" },
  { id: "research", label: "Research", sub: "Web search", x: 510, y: 200, c: ICE },
  { id: "draft", label: "Draft plan", sub: "Claude API", x: 510, y: 460, c: GOLD },
  { id: "review", label: "Review", sub: "Checks", x: 730, y: 330, c: OK },
  { id: "pdf", label: "Render PDF", sub: "Document", x: 950, y: 230, c: "#C7CDD6" },
  { id: "mail", label: "Send email", sub: "Gmail", x: 950, y: 430, c: "#E06666" },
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
      <rect width="1280" height="800" fill="#0B111A" />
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
          <rect x={n.x} y={n.y} width={NW} height={NH} rx="12" fill="#152031" stroke={PLAT} strokeOpacity="0.14" />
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
          <stop offset="0" stopColor="#3D6A8A" />
          <stop offset="1" stopColor="#2A4C66" />
        </linearGradient>
        <linearGradient id="mdClipB" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8A6A3D" />
          <stop offset="1" stopColor="#6A4F2A" />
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
        return <rect key={i} x={120 + i * 12.3} y={712 - h / 2} width="6" height={h} rx="3" fill={ICE} opacity="0.5" />;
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
