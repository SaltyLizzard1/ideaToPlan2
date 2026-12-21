"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import s from "./proto.module.css";
import AppWindow from "./AppWindow";
import { FootageScene, Gauge, PipelineLog, PlanningScene, ReportingScene } from "./Illustrations";
import { PRIMARY_SCENES, ROTATE_MS, SECONDARY_SCENE } from "./recordingSlots";
import { useReducedMotion } from "./useReducedMotion";
import { inquiryMailto } from "@/lib/inquiry";

type V = CSSProperties & Record<`--${string}`, string | number>;

// The connections drawn between windows, in the stage's 1000 x 800 coordinate system.
const LINKS = [
  { id: "lkLogGauge", d: "M372 664 C 470 664, 548 640, 642 604", dur: 3.4 },
  { id: "lkSecGauge", d: "M902 248 C 952 320, 902 380, 830 396", dur: 2.8 },
  { id: "lkMainSec", d: "M610 150 C 620 104, 660 84, 724 80", dur: 2.4 },
  { id: "lkMainLog", d: "M168 520 C 168 560, 150 580, 120 612", dur: 2.2 },
];

export default function Hero() {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Pointer parallax: layers drift in proportion to their depth. Mouse and pen
  // only, never with reduced motion.
  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero || !stage || reduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const my = ((e.clientY - r.top) / r.height - 0.5) * 2;
        stage.style.setProperty("--mx", mx.toFixed(3));
        stage.style.setProperty("--my", my.toFixed(3));
      });
    };
    const onLeave = () => {
      stage.style.setProperty("--mx", "0");
      stage.style.setProperty("--my", "0");
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return (
    <section ref={heroRef} className={s.hero} aria-labelledby="proto-hero-title">
      <div className={s.ambient} aria-hidden="true" />
      <div className={s.ambientGrid} aria-hidden="true" />

      <div className="page-container">
        <div className={s.heroGrid}>
          <div className={s.heroCopy}>
            <h1 id="proto-hero-title" className={s.headline}>
              <span className={s.headLine1}>Complex problems.</span>
              <span className={s.headLine2}>Intelligent solutions.</span>
            </h1>
            <p className={s.disciplines}>
              Automation <span aria-hidden="true">·</span> Integration <span aria-hidden="true">·</span> Analytics{" "}
              <span aria-hidden="true">·</span> AI
            </p>
            <div className={s.ctas}>
              <Link href="/case-studies/qylat-analytics" className={s.ctaPrimary}>
                Explore my work <span className={s.arrow} aria-hidden="true">→</span>
              </Link>
              <a href={inquiryMailto("Homepage prototype")} className={s.ctaSecondary}>
                Let&apos;s talk
              </a>
            </div>
            <span className={s.streamOrigin} aria-hidden="true" />
          </div>

          <div className={s.stageWrap} aria-label="Illustrative product walkthroughs" role="group">
            <div ref={stageRef} className={s.stage}>
              {/* Orbits, farthest back */}
              <div className={`${s.layer} ${s.lRings}`} aria-hidden="true">
                <svg viewBox="0 0 740 600" style={{ width: "100%", height: "auto", display: "block" }}>
                  <ellipse cx="370" cy="300" rx="350" ry="250" fill="none" stroke="#82BDD8" strokeOpacity="0.1" />
                  <ellipse cx="370" cy="300" rx="260" ry="185" fill="none" stroke="#D4AF58" strokeOpacity="0.12" strokeDasharray="2 8" />
                  <circle r="3.5" fill="#D4AF58" opacity="0.8" className={s.particlesAlways}>
                    <animateMotion dur="26s" repeatCount="indefinite" path="M20 300 a350 250 0 1 0 700 0 a350 250 0 1 0 -700 0" />
                  </circle>
                  <circle r="2.5" fill="#82BDD8" opacity="0.8" className={s.particlesAlways}>
                    <animateMotion dur="19s" repeatCount="indefinite" path="M630 300 a260 185 0 1 0 -520 0 a260 185 0 1 0 520 0" />
                  </circle>
                </svg>
              </div>

              <div className={`${s.layer} ${s.lSecondary}`}>
                <div className={s.float} style={{ "--fd": "11s", "--fdelay": "-3s" } as V}>
                  <AppWindow
                    scenes={[SECONDARY_SCENE]}
                    illustrations={{ footage: <FootageScene /> }}
                    ratio="640 / 300"
                    reducedMotion={reduced}
                  />
                </div>
              </div>

              <div className={`${s.layer} ${s.lPrimary}`}>
                <div className={s.halo} style={{ inset: "10% 5%", background: "rgba(130,189,216,0.16)" }} aria-hidden="true" />
                <div className={s.float} style={{ "--fd": "9s" } as V}>
                  <AppWindow
                    scenes={PRIMARY_SCENES}
                    illustrations={{ reporting: <ReportingScene />, planning: <PlanningScene /> }}
                    rotateMs={ROTATE_MS}
                    reducedMotion={reduced}
                  />
                </div>
              </div>

              {/* Data travelling between the systems */}
              <div className={`${s.layer} ${s.lLinks}`} aria-hidden="true">
                <svg className={s.links} viewBox="0 0 1000 800" preserveAspectRatio="none">
                  <defs>
                    <radialGradient id="pkGold">
                      <stop offset="0" stopColor="#FFF3CF" />
                      <stop offset="0.35" stopColor="#D4AF58" />
                      <stop offset="1" stopColor="#D4AF58" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="pkIce">
                      <stop offset="0" stopColor="#EAF6FC" />
                      <stop offset="0.35" stopColor="#82BDD8" />
                      <stop offset="1" stopColor="#82BDD8" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  {LINKS.map((l) => (
                    <path key={l.id} id={l.id} d={l.d} fill="none" stroke="#D4AF58" strokeOpacity="0.32" strokeWidth="1.4" strokeDasharray="1 6" strokeLinecap="round" />
                  ))}
                  <g className={s.particlesAlways}>
                    {LINKS.flatMap((l, li) =>
                      [0, 1].map((k) => (
                        <circle key={`${l.id}-${k}`} r={k === 0 ? 9 : 7} fill={`url(#${(li + k) % 2 ? "pkIce" : "pkGold"})`}>
                          <animateMotion dur={`${l.dur}s`} begin={`${k * (l.dur / 2) + li * 0.3}s`} repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1">
                            <mpath href={`#${l.id}`} />
                          </animateMotion>
                        </circle>
                      ))
                    )}
                  </g>
                </svg>
              </div>

              <div className={`${s.layer} ${s.lGauge}`}>
                <div className={s.float} style={{ "--fd": "8s", "--fdelay": "-2s" } as V}>
                  <div className={s.gaugeDisc}>
                    <Gauge />
                  </div>
                </div>
              </div>

              <div className={`${s.layer} ${s.lLog}`}>
                <div className={s.float} style={{ "--fd": "10s", "--fdelay": "-5s" } as V}>
                  <div className={s.window}>
                    <div className={s.windowBar}>
                      <span className={s.dots} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className={s.address}>pipeline</span>
                      <span className={s.illustrative}>Illustrative</span>
                    </div>
                    <PipelineLog />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
