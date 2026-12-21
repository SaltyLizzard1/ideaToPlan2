"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./proto.module.css";
import { useReducedMotion } from "./useReducedMotion";

// Visual storytelling section: disconnected sources → integration → processing
// → insight. The gold stream from the hero runs through all four stages and is
// drawn as the visitor scrolls; each stage lights up when the stream reaches it.
// Shapes only: no figures, no real data.

type V = CSSProperties & Record<`--${string}`, string | number>;

const GOLD = "#D4AF58";
const ICE = "#82BDD8";
const PLAT = "#F4F5F7";
const NOISE = "#8C6F76";

const STAGES = [
  { title: "Disconnected sources", line: "Every system reports its own way." },
  { title: "Integration", line: "One pipeline, on one schedule." },
  { title: "Processing", line: "Duplicates and noise removed." },
  { title: "Insight", line: "Figures you can act on." },
];

/* ───── Stage art, each in a local 300 x 260 box, flow enters left and leaves right ───── */

type Frag = { x: number; y: number; kind: "bars" | "spark" | "dots" | "table" | "ring" | "block"; c: string; dx: number; dy: number; r0: number; dd: number };
const FRAGS: Frag[] = [
  { x: 34, y: 38, kind: "bars", c: ICE, dx: 7, dy: -5, r0: -6, dd: 7 },
  { x: 150, y: 26, kind: "spark", c: GOLD, dx: -6, dy: 6, r0: 4, dd: 8.5 },
  { x: 222, y: 76, kind: "dots", c: PLAT, dx: 5, dy: 7, r0: 8, dd: 6.5 },
  { x: 70, y: 114, kind: "table", c: PLAT, dx: -8, dy: -4, r0: -3, dd: 9 },
  { x: 178, y: 140, kind: "ring", c: ICE, dx: 6, dy: -7, r0: 0, dd: 7.5 },
  { x: 24, y: 190, kind: "block", c: GOLD, dx: 5, dy: 5, r0: 10, dd: 8 },
  { x: 120, y: 200, kind: "spark", c: ICE, dx: -5, dy: -6, r0: -9, dd: 6.8 },
  { x: 236, y: 198, kind: "bars", c: PLAT, dx: -7, dy: 4, r0: 5, dd: 9.5 },
];

function Fragment({ f, i }: { f: Frag; i: number }) {
  const style: V = { "--dx": `${f.dx}px`, "--dy": `${f.dy}px`, "--r0": `${f.r0}deg`, "--r1": `${f.r0 + 6}deg`, "--dd": `${f.dd}s`, "--ddl": `${-i * 1.3}s` };
  let art;
  switch (f.kind) {
    case "bars":
      art = [0, 1, 2].map((b) => <rect key={b} x={b * 9} y={22 - (8 + b * 6)} width="6" height={8 + b * 6} rx="1.5" fill={f.c} opacity="0.75" />);
      break;
    case "spark":
      art = <polyline points="0,18 9,10 17,14 26,4 36,9" fill="none" stroke={f.c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />;
      break;
    case "dots":
      art = [0, 1, 2, 3, 4, 5].map((d) => <circle key={d} cx={(d % 3) * 9} cy={Math.floor(d / 3) * 9} r="2.5" fill={f.c} opacity={0.3 + (d % 3) * 0.25} />);
      break;
    case "table":
      art = [0, 1, 2].map((r) => <rect key={r} x="0" y={r * 8} width={34 - r * 7} height="4" rx="2" fill={f.c} opacity="0.4" />);
      break;
    case "ring":
      art = <path d="M14 2 A12 12 0 1 1 3 18" fill="none" stroke={f.c} strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />;
      break;
    case "block":
      art = <rect x="0" y="0" width="28" height="18" rx="4" fill="none" stroke={f.c} strokeOpacity="0.7" strokeDasharray="3 3" />;
      break;
  }
  return (
    <g transform={`translate(${f.x} ${f.y})`}>
      <g className={s.fragment} style={style}>
        <rect x="-8" y="-8" width="52" height="40" rx="8" fill={PLAT} opacity="0.035" stroke={PLAT} strokeOpacity="0.07" />
        {art}
      </g>
    </g>
  );
}

function StageSources() {
  return (
    <g>
      {FRAGS.map((f, i) => (
        <Fragment key={i} f={f} i={i} />
      ))}
    </g>
  );
}

const CURVES = [36, 78, 112, 150, 186, 226];

function StageIntegration({ uid }: { uid: string }) {
  return (
    <g>
      {CURVES.map((y, i) => (
        <path key={y} id={`${uid}c${i}`} d={`M8 ${y} C 130 ${y}, 170 130, 292 130`} fill="none" stroke={i % 2 ? ICE : GOLD} strokeOpacity="0.32" strokeWidth="1.4" />
      ))}
      <circle cx="292" cy="130" r="5" fill={GOLD} />
      <circle cx="292" cy="130" r="12" fill={GOLD} opacity="0.15" />
      <g className={s.particles}>
        {CURVES.map((_, i) => (
          <circle key={i} r="6" fill={`url(#${uid}${i % 2 ? "pi" : "pg"})`}>
            <animateMotion dur="2.4s" begin={`${i * 0.37}s`} repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.5 0 0.6 1">
              <mpath href={`#${uid}c${i}`} />
            </animateMotion>
          </circle>
        ))}
      </g>
    </g>
  );
}

function StageProcessing({ uid }: { uid: string }) {
  const ticks = Array.from({ length: 48 }, (_, i) => i);
  return (
    <g>
      <path id={`${uid}in`} d="M0 130 H 96" stroke={GOLD} strokeOpacity="0.5" strokeWidth="1.6" />
      <path id={`${uid}out`} d="M204 130 H 300" stroke={GOLD} strokeOpacity="0.8" strokeWidth="2" />
      <path id={`${uid}rej`} d="M150 182 C 150 210, 170 232, 214 246" fill="none" stroke={NOISE} strokeOpacity="0.55" strokeDasharray="2 4" />
      <g className={s.coreRing}>
        {ticks.map((i) => (
          <line key={i} x1="150" y1="68" x2="150" y2={i % 4 === 0 ? 78 : 74} stroke={i % 4 === 0 ? GOLD : PLAT} strokeOpacity={i % 4 === 0 ? 0.7 : 0.25} transform={`rotate(${i * 7.5} 150 130)`} />
        ))}
      </g>
      <g className={s.coreRingReverse}>
        <circle cx="150" cy="130" r="46" fill="none" stroke={ICE} strokeOpacity="0.45" strokeDasharray="10 6" />
      </g>
      <circle cx="150" cy="130" r="32" fill="#0B1018" stroke={GOLD} strokeOpacity="0.7" />
      <circle className={s.corePulse} cx="150" cy="130" r="13" fill={GOLD} />
      <g className={s.particles}>
        {[0, 0.5, 1].map((b) => (
          <circle key={`i${b}`} r="6" fill={`url(#${uid}pg)`}>
            <animateMotion dur="1.5s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href={`#${uid}in`} />
            </animateMotion>
          </circle>
        ))}
        {[0.2, 0.7, 1.2].map((b) => (
          <circle key={`o${b}`} r="7" fill={`url(#${uid}pg)`}>
            <animateMotion dur="1.5s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href={`#${uid}out`} />
            </animateMotion>
          </circle>
        ))}
        {[0, 1.4].map((b) => (
          <circle key={`r${b}`} r="4" fill={NOISE}>
            <animateMotion dur="2.8s" begin={`${b}s`} repeatCount="indefinite">
              <mpath href={`#${uid}rej`} />
            </animateMotion>
            <animate attributeName="opacity" values="0.9;0" dur="2.8s" begin={`${b}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </g>
  );
}

function StageInsight({ uid }: { uid: string }) {
  return (
    <g>
      <path d="M0 130 C 24 130, 30 190, 52 190" fill="none" stroke={GOLD} strokeOpacity="0.8" strokeWidth="2" />
      {[90, 130, 170].map((y) => (
        <line key={y} x1="52" x2="282" y1={y} y2={y} stroke={PLAT} strokeOpacity="0.06" />
      ))}
      <line x1="52" x2="282" y1="210" y2="210" stroke={PLAT} strokeOpacity="0.18" />
      <path className={s.insightArea} d="M52 190 C 92 185, 112 160, 147 158 S 212 120, 272 70 L272 210 L52 210 Z" fill={`url(#${uid}area)`} />
      <path className={s.insightLine} pathLength={1} d="M52 190 C 92 185, 112 160, 147 158 S 212 120, 272 70" fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
      <circle className={s.insightHalo} cx="272" cy="70" r="7" fill="none" stroke={GOLD} strokeWidth="2" />
      <circle cx="272" cy="70" r="5" fill="#FFF3CF" />
      <circle cx="74" cy="56" r="15" fill="none" stroke={GOLD} strokeOpacity="0.5" />
      <path className={s.insightCheck} pathLength={1} d="M67 56 l5 5 l10 -11" fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <radialGradient id={`${uid}pg`}>
        <stop offset="0" stopColor="#FFF3CF" />
        <stop offset="0.4" stopColor={GOLD} />
        <stop offset="1" stopColor={GOLD} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}pi`}>
        <stop offset="0" stopColor="#EAF6FC" />
        <stop offset="0.4" stopColor={ICE} />
        <stop offset="1" stopColor={ICE} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}area`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={GOLD} stopOpacity="0.28" />
        <stop offset="1" stopColor={GOLD} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}stream`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={GOLD} stopOpacity="0.9" />
        <stop offset="1" stopColor={GOLD} />
      </linearGradient>
    </defs>
  );
}

function StageArt({ i, uid }: { i: number; uid: string }) {
  if (i === 0) return <StageSources />;
  if (i === 1) return <StageIntegration uid={uid} />;
  if (i === 2) return <StageProcessing uid={uid} />;
  return <StageInsight uid={uid} />;
}

export default function DataStory() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (reduced) {
      root.style.setProperty("--p", "1");
      setLit(4);
      return;
    }
    let frame = 0;
    let last = -1;
    // Desktop: the stream reaches stage i at roughly these fractions of its length.
    const THRESHOLDS = [0.12, 0.33, 0.55, 0.77];
    const update = () => {
      const vh = window.innerHeight;
      const desktop = flowRef.current;
      let p: number;
      let n: number;
      if (desktop && desktop.offsetParent) {
        // p runs 0 to 1 while the scene's top moves from 88% to 38% of the screen.
        const top = desktop.getBoundingClientRect().top;
        p = Math.min(1, Math.max(0, (vh * 0.88 - top) / (vh * 0.5)));
        n = THRESHOLDS.filter((t) => p >= t).length;
      } else {
        // Phones: each stage lights as it reaches three quarters of the way up the screen.
        const mob = mobileRef.current;
        if (!mob) return;
        const r = mob.getBoundingClientRect();
        p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
        n = Array.from(mob.children).filter((c) => c.getBoundingClientRect().top < vh * 0.75).length;
      }
      root.style.setProperty("--p", p.toFixed(4));
      if (n !== last) {
        last = n;
        setLit(n);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <section ref={rootRef} className={s.story} aria-labelledby="proto-story-title">
      <div className="page-container">
        <div className={s.storyHead}>
          <h2 id="proto-story-title" className={s.storyTitle}>
            Scattered numbers in. <em>One trusted answer</em> out.
          </h2>
        </div>

        {/* Desktop: one continuous scene */}
        <div ref={flowRef} className={s.flowDesktop}>
          <svg className={s.flowSvg} viewBox="0 0 1200 300" role="img" aria-label="Data from disconnected sources is integrated, processed and turned into a reliable insight">
            <Defs uid="d" />
            <path className={s.streamPath} pathLength={1} d="M8 -60 V 110 Q 8 170 68 170 H 900" fill="none" stroke="url(#dstream)" strokeWidth="2.2" />
            {STAGES.map((_, i) => (
              <g key={i} transform={`translate(${i * 300} 40)`} className={`${s.stageArt} ${lit > i ? s.isOn : ""}`}>
                <StageArt i={i} uid={`d${i}`} />
                {i > 0 && <Defs uid={`d${i}`} />}
              </g>
            ))}
          </svg>
          <div className={s.stagesLabels}>
            {STAGES.map((st, i) => (
              <div key={st.title} className={`${s.stageLabel} ${lit > i ? s.isOn : ""}`}>
                <span className={s.stageNum}>0{i + 1}</span>
                <h3>{st.title}</h3>
                <p>{st.line}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Phones and tablets: the stream runs down the left, stages stack */}
        <div ref={mobileRef} className={s.flowMobile}>
          {STAGES.map((st, i) => (
            <div key={st.title} className={`${s.mStage} ${lit > i ? s.isOn : ""}`}>
              <span className={s.stageNum}>0{i + 1}</span>
              <h3>{st.title}</h3>
              <p>{st.line}</p>
              <svg viewBox="0 0 300 260" aria-hidden="true">
                <Defs uid={`m${i}`} />
                <g className={lit > i ? s.isOn : ""}>
                  <StageArt i={i} uid={`m${i}`} />
                </g>
              </svg>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
