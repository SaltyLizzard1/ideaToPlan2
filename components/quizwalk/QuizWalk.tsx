"use client";

import type { CSSProperties, ReactNode } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import j from "@/components/journey/journey.module.css";
import { attrs, type Frame } from "@/components/runway/Runway";
import { usePlayback } from "@/components/runway/usePlayback";
import type { Option } from "./layout";
import { frame, NEXT, picked, QUIZ_MS, STEPS, SUBMIT, type Step } from "./model";
export { QUIZ_LINGER_MS } from "./model";

/**
 * The carousel brightens whatever is on a screen, and a correcting filter costs
 * half the frame rate. So each color is a variable: the screen gets it corrected
 * for that brightening, the moving layers get the site's color as it is.
 */
const PALETTE = ["#5e7a4e", "#7d8478", "#1d2430", "#2c3340", "#2d1a00", "#6b707a", "#8b6914", "#91a882", "#92959b", "#b9bbc0", "#c9a030", "#d5d6cd", "#d8d6d3", "#d9be5c", "#ddb945", "#ddd8d0", "#e1ddd8", "#e2c04c", "#e8c84a", "#ebf0e6", "#ece8e0", "#f3de7e", "#fbf6e3", "#fdfbf3", "#fff", "#fffefb"];
export const V = (hex: string) => `var(--c${hex.slice(1).toLowerCase()})`;
const full = (h: string) => (h.length === 4 ? [...h.slice(1)].map((x) => x + x).join("") : h.slice(1));
function corrected(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(full(hex).slice(i, i + 2), 16) / 1.12)), y = 0.213 * r + 0.715 * g + 0.072 * b;
  return `rgb(${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, y + (v - y) * 0.8)))).join(" ")})`;
}
const colors = (f: (hex: string) => string) => Object.fromEntries(PALETTE.map((h) => [`--c${h.slice(1)}`, f(h)])) as CSSProperties;
export const AS_IS = colors((h) => h), ON_SCREEN = colors(corrected);

// The assessment page's own colors.
const SAGE = V("#EBF0E6"), HEAD = V("#91A882"), ESPRESSO = V("#2D1A00"), SLATE = V("#2C3340"), QUIET = V("#6B707A"), GOLD = V("#E8C84A"), CREAM = V("#FBF6E3"), RULE = V("#C9A030"), PILL = V("#D8D6D3");
const SANS = "var(--font-inter, Inter), Inter, system-ui, sans-serif", SERIF = "'Cormorant Garamond', var(--font-cormorant, Georgia), Georgia, serif";

export const Say = ({ x, y, size, w = 500, c = SLATE, serif, anchor, italic, children }: { x: number; y: number; size: number; w?: number; c?: string; serif?: boolean; anchor?: "middle" | "end"; italic?: boolean; children: ReactNode }) => (
  <text x={x} y={y} style={{ fontFamily: serif ? SERIF : SANS }} fontSize={size} fontWeight={serif ? 700 : w} fontStyle={italic ? "italic" : undefined} fill={c} textAnchor={anchor}>{children}</text>
);

function Choice({ o, kind, on, off }: { o: Option; kind: Step["kind"]; on?: boolean; off?: boolean }) {
  const pair = kind === "pair";
  return (
    <g>
      {on && <rect x={o.x + 2} y={o.y + 7} width={o.w} height={o.h} rx={pair ? 14 : o.h / 2} fill={V("#2C3340")} opacity="0.13" />}
      <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={pair ? 14 : o.h / 2} fill={off ? V("#FDFBF3") : on ? (pair ? CREAM : GOLD) : V("#fff")} stroke={off ? V("#ECE8E0") : on ? (pair ? RULE : ESPRESSO) : PILL} strokeWidth={pair ? 2.5 : 1.75} />
      <Say x={o.x + o.w / 2} y={o.y + o.h / 2 + 9.5} size={27} w={pair ? 600 : 500} c={off ? V("#B9BBC0") : on ? ESPRESSO : SLATE} anchor="middle">{o.label}</Say>
    </g>
  );
}
const Button = ({ b, id, children }: { b: typeof NEXT; id: string; children: string }) => (
  <g><rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={`url(#${id})`} stroke={ESPRESSO} strokeWidth="1.75" /><Say x={b.x + b.w / 2} y={b.y + 36} size={27} w={600} c={ESPRESSO} anchor="middle">{children}</Say></g>
);

export function Shell({ note, size = 24 }: { note: string; size?: number }) {
  return (
    <>
      <rect width="1280" height="800" fill={SAGE} />
      <circle cx="1206" cy="120" r="190" fill={V("#D9BE5C")} opacity="0.16" />
      <circle cx="40" cy="720" r="130" fill={V("#D9BE5C")} opacity="0.09" />
      <rect width="1280" height="62" fill={HEAD} />
      <rect y="62" width="1280" height="3" fill={RULE} />
      <image href="/prototype/qylat/logo.webp" x="28" y="3" width="156" height="56" />
      <Say x={1180} y={size > 24 ? 43 : 40} size={size} w={600} c={ESPRESSO} anchor="end">{note}</Say>
    </>
  );
}

/** The five questions as they stand before anything is chosen, and the result page. */
function Pages({ f, id }: { f: Frame; id: string }) {
  return (
    <>
      <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor={V("#DDB945")} /><stop offset="0.55" stopColor={V("#F3DE7E")} /><stop offset="1" stopColor={V("#E2C04C")} /></linearGradient></defs>
      {STEPS.map((s, i) => (
        <g key={s.title} {...attrs(f, `q-${i}`)}>
          <Shell note="Sample answers" />
          <Say x={612} y={121} size={50} serif c={ESPRESSO} anchor="middle">Find the Work That Funds the Life You Want</Say>
          <rect x="64" y="142" width="1096" height="9" rx="4.5" fill={V("#D5D6CD")} />
          <rect x="64" y="166" width="1096" height="462" rx="20" fill={V("#fff")} stroke={V("#E1DDD8")} strokeWidth="1.5" />
          <Say x={92} y={218} size={44} serif c={ESPRESSO}>{s.title}</Say>
          <Say x={92} y={258} size={25} w={400} c={QUIET}>{s.sub}</Say>
          {s.options.map((o) => <Choice key={o.label} o={o} kind={s.kind} />)}
          {s.kind === "pair" && [0, 1, 2, 3].map((k) => <Say key={k} x={612} y={278 + k * 82 + 43} size={24} w={700} c={V("#92959B")} anchor="middle">OR</Say>)}
          {i === 4 && <><Say x={92} y={311} size={26} w={600}>Hours available per week</Say><Say x={92} y={437} size={26} w={600}>Monthly income target</Say></>}
          {i > 0 && <Say x={92} y={676} size={27}>← Back</Say>}
          {i === 4 ? <Button b={SUBMIT} id={id}>Show me my matches</Button> : <Button b={NEXT} id={id}>Next →</Button>}
        </g>
      ))}
      <g {...attrs(f, "q-5")}>
        <Shell note="Example result" />
        <Say x={640} y={134} size={58} serif c={ESPRESSO} anchor="middle">My Business Matches</Say>
      </g>
    </>
  );
}

/** What the person does, and what comes back. */
function Live({ f }: { f: Frame }) {
  const k = (id: string) => attrs(f, id), strong = { fontWeight: 700, fill: ESPRESSO } as const;
  return (
    <>
      {STEPS.map((s, i) => (
        <g key={s.title} {...k(`q-${i}`)}>
          <rect x="64" y="142" height="9" rx="4.5" fill={GOLD} {...k("q-bar")} />
          {s.count && <text x={92 + s.sub.length * 13.1} y="258" style={{ fontFamily: SANS }} fontSize="25" fontWeight="600" fill={V("#8B6914")} {...k(`q-count-${i}`)}>{f[`q-count-${i}`].text}</text>}
          {f[`q-full-${i}`] && <g {...k(`q-full-${i}`)}>{s.options.filter((o) => !s.picks.includes(o.label)).map((o) => <Choice key={o.label} o={o} kind={s.kind} off />)}</g>}
          {picked(s).map((o, p) => <g key={o.label} {...k(`q-pick-${i}-${p}`)}><Choice o={o} kind={s.kind} on /></g>)}
        </g>
      ))}
      <g {...k("q-5")}>
        <g {...k("q-card")}>
          <g {...k("q-shade")}>
            <rect x="96" y="160" width="1080" height="482" rx="30" fill={V("#2C3340")} opacity="0.06" /><rect x="104" y="166" width="1064" height="470" rx="26" fill={V("#2C3340")} opacity="0.1" />
          </g>
          <rect x="110" y="166" width="1060" height="470" rx="20" fill={V("#FFFEFB")} stroke={V("#DDD8D0")} strokeWidth="1.5" />
          <path d="M130 166H1150" stroke={GOLD} strokeWidth="7" strokeLinecap="round" />
          <Say x={150} y={216} size={24} w={600} c={QUIET}>FREELANCE</Say>
          <Say x={148} y={282} size={70} serif c={ESPRESSO}>1. AI Workflow Consultant</Say>
          <Say x={148} y={348} size={70} serif c={ESPRESSO}>for Small Businesses</Say>
          <g {...k("q-why")}>
            <rect x="150" y="380" width="4" height="120" rx="2" fill={RULE} />
            <Say x={176} y={408} size={31} italic>Your <tspan {...strong}>AI and automation tools</tspan> skill combined with</Say>
            <Say x={176} y={451} size={31} italic><tspan {...strong}>technical support and IT</tspan> experience means you can both</Say>
            <Say x={176} y={494} size={31} italic>design the workflow and troubleshoot when it breaks.</Say>
          </g>
          <g {...k("q-step")}>
            <Say x={150} y={554} size={24} w={600} c={QUIET}>FIRST STEPS</Say>
            <Say x={150} y={598} size={33}><tspan fill={V("#8B6914")} fontWeight="700">1. </tspan>Pick 1 real workflow you can automate today.</Say>
          </g>
        </g>
      </g>
      <g {...k("q-cursor")}><path d="M0 0L0 46L11 36L19 54L28 50L20 33L35 32Z" fill={V("#fff")} stroke={V("#1D2430")} strokeWidth="3" strokeLinejoin="round" /></g>
    </>
  );
}

/** At rest: the first question before the visit, the match after it. Still versions show the match. */
export function QuizScreen({ done }: { done: boolean }) {
  const f = frame(done ? QUIZ_MS : 0, 0), end = frame(QUIZ_MS, 0);
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel: a person answers the five questions of the Discover Your Idea assessment and gets a match, AI Workflow Consultant for Small Businesses, with why it fits and a first step">
      <g style={ON_SCREEN}>
        <g className={j.moving}><Pages f={f} id="qwRest" /><Live f={f} /></g>
        <g className={j.still}><Pages f={end} id="qwStill" /><Live f={end} /></g>
      </g>
    </svg>
  );
}

/** Someone goes through the five questions. Once per visit. */
export function QuizBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = usePlayback(frame, QUIZ_MS, playing, onDone), f = frame(0, 0);
  return (
    <div ref={root} className={d.breakout} style={AS_IS} aria-hidden="true">
      <div className={a.sheet} style={{ filter: "none" }}><svg viewBox="0 0 1280 800"><Pages f={f} id="qwPlay" /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`}><Live f={f} /></svg>
    </div>
  );
}
