"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import s from "@/components/exhibit/exhibit.module.css";
import l from "./lab.module.css";
import Bench from "./Bench";
import WebglDevice from "./WebglDevice";
import { OptimizedCssDevice } from "./CssDevice";
import { clamp, DRIFT, HOLD_MS, labStats, layoutGeo, poseOf, project, Timeline, type Draw, type Geo, type Input, type Renderer } from "./timeline";

// Only the unmodified renderer needs the Motion library.
const CurrentCssDevice = dynamic(() => import("./CssDeviceCurrent"));

export const NAMES: Record<Renderer | "carousel", string> = { css: "Current CSS", "css-optimized": "Optimized CSS", webgl: "WebGL", carousel: "Full CSS carousel" };

export default function LabStage({ renderer }: { renderer: Renderer }) {
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const line = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const draw = useRef<Draw>(null);
  const timeline = useRef<Timeline | null>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [force, setForce] = useState(false);
  const [bench, setBench] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const input = useRef<Input>({ playing: true, hovered: false, px: 0, py: 0 });
  input.current.playing = playing;
  const dirty = useRef(true);
  const onReady = useCallback(() => { performance.mark("lab-ready"); setReady(true); dirty.current = true; }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setForce(q.get("gl") === "force");
    setBench(q.get("bench") !== null);
    if (q.get("at") !== null) input.current.pin = Number(q.get("at"));
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setGeo(layoutGeo(el.clientWidth, el.clientHeight, window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // One clock for whichever renderer is mounted.
  useEffect(() => {
    if (!geo || reduced === null) return;
    dirty.current = true;
    if (!timeline.current || reduced) timeline.current = new Timeline(reduced);
    const tl = timeline.current;
    let raf = 0, last = performance.now(), onScreen = true, announced = false;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(stage.current!);
    const connector = () => {
      const h = title.current;
      if (!h || !line.current || !dot.current) return;
      let o = 0;
      if (!geo.mobile) {
        const [x1, y1] = project(geo, poseOf(geo, tl.frame), geo.cw / 2, geo.H * 0.08);
        const f = h.parentElement!.parentElement!;
        const x2 = f.offsetLeft - 14, y2 = f.offsetTop + h.offsetTop - f.offsetTop + 14;
        const kx = Math.max(x1 + 10, Math.min(x2 - 36, x1 + (y2 - y1)));
        if (x2 - kx >= 12 && y2 > y1) {
          line.current.setAttribute("d", `M${x1.toFixed(1)} ${y1.toFixed(1)} L${kx.toFixed(1)} ${y2.toFixed(1)} H${x2.toFixed(1)}`);
          dot.current.setAttribute("cx", x1.toFixed(1));
          dot.current.setAttribute("cy", y1.toFixed(1));
          o = clamp(1 - (Math.abs(tl.frame.o) - DRIFT - 0.01) / 0.1);
        }
      }
      line.current.style.opacity = dot.current.style.opacity = o.toFixed(3);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(250, now - last);
      last = now;
      if (document.hidden || !onScreen) return;
      const t0 = performance.now();
      const moved = tl.tick(dt, input.current);
      if ((moved || dirty.current) && draw.current) {
        draw.current(tl.frame, geo);
        connector();
        if (fill.current) fill.current.style.transform = `scaleX(${clamp(tl.t / HOLD_MS)})`;
        dirty.current = false;
        labStats.workMs += performance.now() - t0;
        labStats.frames += 1;
        if (!announced && renderer !== "webgl") { announced = true; onReady(); }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [geo, reduced, renderer, onReady]);

  const vars = (geo ? { "--px": `${geo.px}px`, "--py": `${geo.py}px`, "--cw": `${geo.cw}px` } : { "--px": "50.5%", "--py": "56.5%", "--cw": "44vw" }) as CSSProperties;

  return (
    <>
      <Backdrop />
      <div className={s.stageRegion} role="region" aria-label="Featured work"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || bench || reduced) return;
          const r = e.currentTarget.getBoundingClientRect();
          Object.assign(input.current, { hovered: true, px: ((e.clientX - r.left) / r.width - 0.5) * 2, py: ((e.clientY - r.top) / r.height - 0.5) * 2 });
        }}
        onPointerLeave={() => { input.current.hovered = false; }}
      >
        <div ref={stage} className={`${s.stage} ${l.stage}`} style={vars}>
          <div className={s.track} aria-hidden="true" style={renderer === "webgl" ? { transformStyle: "flat", perspective: "inherit", perspectiveOrigin: "inherit" } : undefined}>
            {renderer === "css" && <CurrentCssDevice geo={geo} ref={draw} />}
            {renderer === "css-optimized" && <OptimizedCssDevice geo={geo} ref={draw} still={reduced ?? false} />}
            {renderer === "webgl" && (reduced === null ? <OptimizedCssDevice geo={geo} ref={null} still /> : <WebglDevice geo={geo} reduced={reduced} force={force} onReady={onReady} ref={draw} />)}
          </div>
        </div>
        <svg className={s.connectorLayer} aria-hidden="true">
          <path ref={line} fill="none" stroke="#e8d3a3" strokeWidth="1.4" style={{ opacity: 0 }} />
          <circle ref={dot} r="2.8" fill="#e8d3a3" style={{ opacity: 0 }} />
        </svg>
        <div className={`${s.feature} ${l.feature}`}>
          <div className={l.copy}>
            <h2 ref={title} className={s.title}>Data Integration &amp; Analytics</h2>
            <p className={l.value}>Connect your systems. Trust your data.</p>
            <p className={l.evidence}>Portfolio: QYLAT Analytics</p>
          </div>
          <Link href="/case-studies/qylat-analytics" className={s.explore}>Explore work <span aria-hidden="true">→</span></Link>
          {!reduced && (
            <div className={s.controls}>
              <button type="button" className={s.ctrl} aria-label="Replay the sequence" onClick={() => { timeline.current?.restart(); setPlaying(true); }}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2v3h-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <span className={s.tick} style={{ width: 90, cursor: "default" }} aria-hidden="true"><span ref={fill} className={s.tickFill} style={{ transform: "scaleX(0)" }} /></span>
              <button type="button" className={s.ctrl} aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => setPlaying((v) => !v)}>
                <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">{playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" /> : <path d="M4 2.5v9l7.5-4.5z" fill="currentColor" />}</svg>
              </button>
            </div>
          )}
        </div>
      </div>
      {bench && ready && <Bench id={renderer} />}
      {!bench && <ReviewBar current={renderer} />}
    </>
  );
}

function ReviewBar({ current }: { current: Renderer }) {
  return (
    <nav className={l.review} aria-label="Prototype review">
      <span>Compare:</span>
      {(["css", "css-optimized", "webgl"] as const).map((r) => (
        <a key={r} href={`/prototype/analytics-lab/${r}`} aria-current={r === current ? "page" : undefined}>{NAMES[r]}</a>
      ))}
      <a href="/prototype/analytics-lab">Benchmark</a>
    </nav>
  );
}

/** The approved scene lighting, with the Analytics tint. Identical HTML for every renderer. */
function Backdrop() {
  return (
    <div className={s.lights} style={{ color: "#2F8FFF" }} aria-hidden="true">
      <div className={s.glowTopRight} /><div className={s.bloom} /><div className={s.beam} /><div className={s.beamThin} /><div className={s.floor} />
      <svg className={s.horizon} viewBox="0 0 1672 941" preserveAspectRatio="none">
        <defs><filter id="hzBlur" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="6" /></filter></defs>
        <path d="M1672 70 C 1400 110, 900 200, 330 400" fill="none" stroke="currentColor" strokeWidth="34" opacity="0.55" filter="url(#hzBlur)" />
        <path d="M1672 70 C 1400 110, 900 200, 330 400" fill="none" stroke="#d6f6ff" strokeWidth="2.4" opacity="0.85" />
        <path d="M1672 150 C 1420 190, 1000 270, 560 440" fill="none" stroke="currentColor" strokeWidth="14" opacity="0.35" filter="url(#hzBlur)" />
        <path d="M560 860 C 900 760, 1250 690, 1672 600" fill="none" stroke="currentColor" strokeWidth="16" opacity="0.7" filter="url(#hzBlur)" />
        <path d="M560 860 C 900 760, 1250 690, 1672 600" fill="none" stroke="#bfefff" strokeWidth="1.6" opacity="0.8" />
        <path d="M0 610 C 200 560, 330 520, 470 470" fill="none" stroke="currentColor" strokeWidth="8" opacity="0.4" filter="url(#hzBlur)" />
        <ellipse cx="760" cy="860" rx="300" ry="34" fill="currentColor" opacity="0.4" filter="url(#hzBlur)" />
        <ellipse cx="1180" cy="760" rx="160" ry="18" fill="#bfefff" opacity="0.3" filter="url(#hzBlur)" />
        <ellipse cx="300" cy="900" rx="200" ry="22" fill="currentColor" opacity="0.3" filter="url(#hzBlur)" />
      </svg>
      <div className={s.vignette} />
    </div>
  );
}
