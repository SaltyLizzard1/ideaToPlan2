"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import s from "./coverflow.module.css";
import { APPS, DWELL_MS, type AppId, type FeaturedApp } from "./apps";
import { AnalyticsScreen, MediaScreen, N8nScreen, PlanningScreen, QylatSiteScreen } from "./AppScreens";

// An original 3D coverflow built on Motion's open-source core (motion/react):
// one continuous `position` value drives every window, so dragging, buttons,
// keys and autoplay all move the same spring. Each window's place is derived
// from its distance to `position`, wrapped so the ring has no ends.

const PLACEHOLDER: Record<AppId, ReactNode> = {
  analytics: <AnalyticsScreen />,
  planning: <PlanningScreen />,
  n8n: <N8nScreen />,
  media: <MediaScreen />,
  qylat: <QylatSiteScreen />,
};

const N = APPS.length;
const mod = (v: number, n: number) => ((v % n) + n) % n;
/** Signed distance from the front, wrapped into [-N/2, N/2). */
const wrap = (o: number) => mod(o + N / 2, N) - N / 2;

type Geometry = { cardW: number; spacing: number; tilt: number; depth: number; chrome: number };

function geometryFor(width: number): Geometry {
  if (width < 768) {
    const cardW = width * 0.84;
    return { cardW, spacing: cardW * 0.74, tilt: 34, depth: 140, chrome: 28 + 30 };
  }
  const cardW = Math.min(860, width * 0.5);
  return { cardW, spacing: cardW * 0.7, tilt: 44, depth: 200, chrome: 38 + 64 };
}

const SPRING = { type: "spring", stiffness: 90, damping: 20, mass: 1 } as const;

/* ───────────── One window ───────────── */

function Slide({
  app,
  index,
  position,
  geom,
  active,
  onSelect,
}: {
  app: FeaturedApp;
  index: number;
  position: MotionValue<number>;
  geom: React.RefObject<Geometry>;
  active: boolean;
  onSelect: (i: number) => void;
}) {
  const offset = useTransform(position, (p) => wrap(index - p));
  const transform = useTransform(offset, (o) => {
    const g = geom.current;
    const a = Math.abs(o);
    const x = Math.sign(o) * (a <= 1 ? a * g.spacing : g.spacing + (a - 1) * g.spacing * 0.42);
    const ry = -Math.max(-1, Math.min(1, o)) * g.tilt;
    const z = -Math.min(a, 3) * g.depth;
    const sc = 1 - Math.min(a, 2) * 0.06;
    return `translateX(${x.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
  });
  const zIndex = useTransform(offset, (o) => Math.round(100 - Math.abs(o) * 10));
  const opacity = useTransform(offset, (o) => (Math.abs(o) > 2.4 ? Math.max(0, 1 - (Math.abs(o) - 2.4) * 3) : 1));
  const shade = useTransform(offset, (o) => Math.min(Math.abs(o), 1.5) * 0.45);

  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  return (
    <motion.div
      className={s.slide}
      style={{ transform, zIndex, opacity }}
      data-active={active ? "true" : "false"}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${N}: ${app.name}`}
      aria-hidden={!active}
    >
      <div className={`${s.window} ${active ? s.activeWindow : ""}`}>
        <div className={s.bar}>
          <span className={s.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className={s.address}>{app.address}</span>
          {!app.recording && <span className={s.placeholderTag}>Placeholder</span>}
        </div>
        <div className={s.screen}>
          {app.recording ? (
            <video ref={videoRef} src={app.recording.src} poster={app.recording.poster} muted loop playsInline preload="metadata" />
          ) : (
            <>
              {PLACEHOLDER[app.id]}
              <span className={s.placeholderNote}>Temporary illustration · recording pending</span>
            </>
          )}
        </div>
        <motion.div className={s.shade} style={{ opacity: shade }} aria-hidden="true" />
      </div>
      <div className={s.reflection} aria-hidden="true" />
      {!active && (
        <button type="button" className={s.slideBtn} tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} />
      )}
    </motion.div>
  );
}

/* ───────────── The coverflow ───────────── */

export default function Coverflow() {
  const stageRef = useRef<HTMLDivElement>(null);
  const position = useMotionValue(0);
  const progress = useMotionValue(0);
  const progressScale = useTransform(progress, (v) => v);
  const geom = useRef<Geometry>(geometryFor(1280));
  const [dims, setDims] = useState<{ cardW: number; chrome: number } | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [announce, setAnnounce] = useState("");
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const dragging = useRef(false);
  const dragged = useRef(false);
  const elapsed = useRef(0);
  /** Where the spring is heading, so rapid presses add up instead of repeating. */
  const target = useRef(0);

  // Reduced motion: no autoplay, no springs.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Size the windows from the stage width.
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      geom.current = geometryFor(el.clientWidth);
      setDims({ cardW: geom.current.cardW, chrome: geom.current.chrome });
      position.set(position.get()); // re-run the transforms with the new geometry
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [position]);

  useMotionValueEvent(position, "change", (v) => {
    const i = mod(Math.round(v), N);
    setActive((prev) => (prev === i ? prev : i));
  });

  // Each new front window restarts the dwell timer.
  useEffect(() => {
    elapsed.current = 0;
    progress.set(0);
  }, [active, progress]);

  const goTo = useCallback(
    (to: number) => {
      anim.current?.stop();
      target.current = to;
      if (reduced) {
        position.set(to);
        return;
      }
      anim.current = animate(position, to, SPRING);
    },
    [position, reduced]
  );

  /** Move by `step` windows from the nearest resting point. */
  const step = useCallback(
    (by: number) => {
      goTo(target.current + by);
    },
    [goTo]
  );

  /** Bring window `i` to the front by the shortest way round. */
  const select = useCallback(
    (i: number) => {
      const cur = target.current;
      const delta = wrap(i - mod(cur, N));
      goTo(cur + Math.round(delta));
    },
    [goTo]
  );

  const manual = useCallback(
    (fn: () => void, label?: string) => {
      setPlaying(false);
      fn();
      if (label) setAnnounce(label);
    },
    []
  );

  // Autoplay clock: runs only while playing, not hovered or focused, the tab is
  // visible and nobody is dragging. The front window's tick fills as it runs.
  useEffect(() => {
    if (!playing || hovered || focused) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      if (!document.hidden && !dragging.current) {
        elapsed.current += dt;
        progress.set(Math.min(1, elapsed.current / DWELL_MS));
        if (elapsed.current >= DWELL_MS) {
          elapsed.current = 0;
          step(1);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, hovered, focused, progress, step]);

  const app = APPS[active];
  const stageVars = dims
    ? ({ "--card-w": `${dims.cardW}px`, "--stage-h": `${dims.cardW * 0.625 + dims.chrome}px` } as CSSProperties)
    : ({ "--card-w": "min(860px, 50vw)", "--stage-h": "calc(min(860px, 50vw) * 0.625 + 102px)" } as CSSProperties);

  return (
    <div
      className={s.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured applications"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
    >
      <motion.div
        ref={stageRef}
        className={s.stage}
        style={stageVars}
        tabIndex={0}
        aria-label="Use the left and right arrow keys to change application"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            manual(() => step(1), `${APPS[mod(active + 1, N)].name}, ${mod(active + 1, N) + 1} of ${N}`);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            manual(() => step(-1), `${APPS[mod(active - 1, N)].name}, ${mod(active - 1, N) + 1} of ${N}`);
          }
        }}
        onPanStart={() => {
          anim.current?.stop();
          dragging.current = true;
          dragged.current = true;
          setPlaying(false);
        }}
        onPan={(_, info) => {
          position.set(position.get() - info.delta.x / geom.current.spacing);
        }}
        onPanEnd={(_, info) => {
          dragging.current = false;
          const fling = -info.velocity.x / (geom.current.spacing * 2.2);
          goTo(Math.round(position.get() + Math.max(-2, Math.min(2, fling))));
          setTimeout(() => (dragged.current = false), 0);
        }}
      >
        <div className={s.track}>
          {APPS.map((a, i) => (
            <Slide
              key={a.id}
              app={a}
              index={i}
              position={position}
              geom={geom}
              active={i === active}
              onSelect={(idx) => {
                if (dragged.current) return;
                manual(() => select(idx), `${APPS[idx].name}, ${idx + 1} of ${N}`);
              }}
            />
          ))}
        </div>
      </motion.div>

      <div className={s.caption}>
        <div>
          <h2 className={s.appName}>{app.name}</h2>
          <p className={s.appLine}>{app.line}</p>
          {app.caseStudy ? (
            <Link href={app.caseStudy} className={s.caseLink}>
              View the case study <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <span className={s.casePending}>Case study in preparation</span>
          )}
        </div>

        <div className={s.controls}>
          <button type="button" className={s.ctrl} aria-label="Previous application" onClick={() => manual(() => step(-1), `${APPS[mod(active - 1, N)].name}, ${mod(active - 1, N) + 1} of ${N}`)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className={s.ticks}>
            {APPS.map((a, i) => (
              <button
                key={a.id}
                type="button"
                className={s.tick}
                aria-label={`Show ${a.name}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => manual(() => select(i), `${a.name}, ${i + 1} of ${N}`)}
              >
                {i === active && (
                  <motion.span className={s.tickFill} style={{ scaleX: playing ? progressScale : 1 }} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
          <button type="button" className={s.ctrl} aria-label="Next application" onClick={() => manual(() => step(1), `${APPS[mod(active + 1, N)].name}, ${mod(active + 1, N) + 1} of ${N}`)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button
            type="button"
            className={s.ctrl}
            aria-label={playing ? "Pause automatic rotation" : "Start automatic rotation"}
            aria-pressed={!playing}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor" /><rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9l7.5-4.5z" fill="currentColor" /></svg>
            )}
          </button>
        </div>
      </div>

      <p className={s.srOnly} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
