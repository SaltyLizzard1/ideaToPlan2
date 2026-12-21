"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import s from "./exhibit.module.css";
import { APPS as ALL_APPS, DWELL_MS, type AppId, type FeaturedApp } from "@/components/coverflow/apps";
import { AnalyticsScreen, MediaScreen, N8nScreen, PlanningScreen, QylatSiteScreen } from "@/components/coverflow/AppScreens";
import { inquiryMailto } from "@/lib/inquiry";

// The approved concept as a working scene. Interaction mechanics are the
// coverflow's (one spring-driven `position`, wrapped ring, autoplay, drag,
// keys, controls); only the presentation differs: windows travel along a
// rising diagonal from lower left to upper right, and the lighting takes the
// selected application's colour.

const PLACEHOLDER: Record<AppId, ReactNode> = {
  analytics: <AnalyticsScreen />,
  planning: <PlanningScreen />,
  n8n: <N8nScreen />,
  media: <MediaScreen />,
  qylat: <QylatSiteScreen />,
};

/** Environment tint per application: all within the concept's electric blues. */
const ACCENT: Record<AppId, { light: string; glow: string }> = {
  analytics: { light: "#2F8FFF", glow: "rgba(60, 200, 245, 0.6)" },
  planning: { light: "#3D62FF", glow: "rgba(110, 140, 255, 0.6)" },
  n8n: { light: "#5B4FF0", glow: "rgba(139, 124, 255, 0.6)" },
  media: { light: "#1AA9D8", glow: "rgba(70, 220, 230, 0.6)" },
  qylat: { light: "#2B7FE0", glow: "rgba(232, 211, 163, 0.5)" },
};

/** Ring order as in the concept: workflow studio left of analytics, media to its right. */
const ORDER: AppId[] = ["analytics", "media", "qylat", "planning", "n8n"];
const APPS: FeaturedApp[] = ORDER.map((id) => ALL_APPS.find((a) => a.id === id)!);

const N = APPS.length;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const wrap = (o: number) => mod(o + N / 2, N) - N / 2;

/* The exhibition path: each property is given at offsets -2..2 from the front
   and interpolated in between. Lengths are fractions of the stage width. */
type Path = {
  px: number; py: number; cw: number;
  x: number[]; y: number[]; z: number[]; ry: number[]; rx: number[]; rz: number[]; sc: number[]; op: number[]; shade: number[];
};
const DESKTOP: Omit<Path, "px" | "py" | "cw"> & { px: number; py: number; cw: number } = {
  px: 0.505, py: 0.565, cw: 0.44,
  x: [-0.88, -0.42, 0, 0.43, 0.82],
  y: [0.15, 0.08, 0, -0.11, -0.2],
  z: [-80, -20, 0, -300, -600],
  ry: [30, 26, 13, 17, 19],
  rx: [4, 4, 4, 3, 2],
  rz: [-7, -7, -7.5, -6, -5],
  sc: [1, 1, 1, 0.86, 0.8],
  op: [0, 1, 1, 1, 0],
  shade: [0.55, 0.04, 0, 0.04, 0.55],
};
const MOBILE: typeof DESKTOP = {
  px: 0.5, py: 0.5, cw: 0.8,
  x: [-1.3, -0.66, 0, 0.64, 1.3],
  y: [0.14, 0.08, 0, -0.08, -0.14],
  z: [-200, -60, 0, -220, -400],
  ry: [24, 20, 10, 14, 16],
  rx: [3, 3, 3, 3, 3],
  rz: [-5, -5, -5, -4, -4],
  sc: [1, 1, 1, 0.95, 0.9],
  op: [0, 1, 1, 1, 0],
  shade: [0.7, 0.25, 0, 0.2, 0.7],
};

function sample(arr: number[], o: number) {
  const c = Math.max(-2, Math.min(2, o)) + 2;
  const i = Math.min(3, Math.floor(c));
  const t = c - i;
  return arr[i] + (arr[i + 1] - arr[i]) * t;
}

type Geo = { w: number; path: typeof DESKTOP; mobile: boolean };

const SPRING = { type: "spring", stiffness: 70, damping: 19, mass: 1.1 } as const;

function Slide({ app, index, position, geo, active, onSelect }: { app: FeaturedApp; index: number; position: MotionValue<number>; geo: React.RefObject<Geo>; active: boolean; onSelect: (i: number) => void }) {
  const offset = useTransform(position, (p) => wrap(index - p));
  const transform = useTransform(offset, (o) => {
    const { w, path } = geo.current;
    const x = sample(path.x, o) * w;
    const y = sample(path.y, o) * w;
    const z = sample(path.z, o);
    return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${sample(path.ry, o).toFixed(2)}deg) rotateX(${sample(path.rx, o).toFixed(2)}deg) rotateZ(${sample(path.rz, o).toFixed(2)}deg) scale(${sample(path.sc, o).toFixed(4)})`;
  });
  const opacity = useTransform(offset, (o) => (Math.abs(o) >= 2 ? 0 : sample(geo.current.path.op, o)));
  const zIndex = useTransform(offset, (o) => Math.round(100 - Math.abs(o) * 10 - (o > 0 ? 3 : 0)));
  const shade = useTransform(offset, (o) => sample(geo.current.path.shade, o));
  const visibility = useTransform(offset, (o) => (Math.abs(o) >= 2 ? "hidden" : "visible"));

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
      style={{ transform, opacity, zIndex, visibility, "--glow": ACCENT[app.id].glow } as unknown as CSSProperties}
      data-active={active ? "true" : "false"}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${N}: ${app.name}`}
      aria-hidden={!active}
    >
      <div className={`${s.window} ${active ? s.windowActive : ""}`}>
        <div className={s.bar}>
          <span className={s.lights3} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className={s.address}>{app.address}</span>
          {!app.recording && <span className={s.tag}>Placeholder</span>}
        </div>
        <div className={s.screen}>
          {app.recording ? (
            <video ref={videoRef} src={app.recording.src} poster={app.recording.poster} muted loop playsInline preload="metadata" />
          ) : (
            <>
              {PLACEHOLDER[app.id]}
              <span className={s.note}>Temporary illustration · recording pending</span>
            </>
          )}
        </div>
        <span className={s.sheen} aria-hidden="true" />
        <motion.span className={s.shade} style={{ opacity: shade }} aria-hidden="true" />
        <span className={s.edge} aria-hidden="true" />
        <span className={s.rim} aria-hidden="true" />
      </div>
      {!active && <button type="button" className={s.slideBtn} tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} />}
    </motion.div>
  );
}

export default function Exhibit() {
  const stageRef = useRef<HTMLDivElement>(null);
  const position = useMotionValue(0);
  const progress = useMotionValue(0);
  const geo = useRef<Geo>({ w: 1440, path: DESKTOP, mobile: false });
  const [layout, setLayout] = useState<{ px: number; py: number; cw: number } | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [announce, setAnnounce] = useState("");
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const target = useRef(0);
  const dragging = useRef(false);
  const dragged = useRef(false);
  const elapsed = useRef(0);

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

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const mobile = w < 900;
      const path = mobile ? MOBILE : DESKTOP;
      geo.current = { w, path, mobile };
      setLayout({ px: path.px * w, py: path.py * h, cw: path.cw * w });
      position.set(position.get());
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
  const step = useCallback((by: number) => goTo(target.current + by), [goTo]);
  const select = useCallback(
    (i: number) => {
      const cur = target.current;
      goTo(cur + Math.round(wrap(i - mod(cur, N))));
    },
    [goTo]
  );
  const say = (i: number) => `${APPS[mod(i, N)].name}, ${mod(i, N) + 1} of ${N}`;
  const manual = useCallback((fn: () => void, label?: string) => {
    setPlaying(false);
    fn();
    if (label) setAnnounce(label);
  }, []);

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
  const accent = ACCENT[app.id];
  const stageVars = (layout
    ? { "--px": `${layout.px}px`, "--py": `${layout.py}px`, "--cw": `${layout.cw}px` }
    : { "--px": "50.5%", "--py": "58.5%", "--cw": "46.5vw" }) as CSSProperties;

  return (
    <>
      <div className={s.lights} style={{ "--accent": accent.light } as CSSProperties} aria-hidden="true">
        <div className={s.glowTopRight} />
        <div className={s.bloom} />
        <div className={s.beam} />
        <div className={s.beamThin} />
        <div className={s.floor} />
        <svg className={s.horizon} viewBox="0 0 1672 941" preserveAspectRatio="none">
          <defs>
            <filter id="hzBlur" x="-10%" y="-200%" width="120%" height="500%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {/* the sweeping light arc behind the windows */}
          <path d="M1672 70 C 1400 110, 900 200, 330 400" fill="none" stroke="currentColor" strokeWidth="34" opacity="0.55" filter="url(#hzBlur)" />
          <path d="M1672 70 C 1400 110, 900 200, 330 400" fill="none" stroke="#d6f6ff" strokeWidth="2.4" opacity="0.85" />
          <path d="M1672 150 C 1420 190, 1000 270, 560 440" fill="none" stroke="currentColor" strokeWidth="14" opacity="0.35" filter="url(#hzBlur)" />
          {/* floor: horizon and reflections */}
          <path d="M560 860 C 900 760, 1250 690, 1672 600" fill="none" stroke="currentColor" strokeWidth="16" opacity="0.7" filter="url(#hzBlur)" />
          <path d="M560 860 C 900 760, 1250 690, 1672 600" fill="none" stroke="#bfefff" strokeWidth="1.6" opacity="0.8" />
          <path d="M0 610 C 200 560, 330 520, 470 470" fill="none" stroke="currentColor" strokeWidth="8" opacity="0.4" filter="url(#hzBlur)" />
          <ellipse cx="760" cy="860" rx="300" ry="34" fill="currentColor" opacity="0.4" filter="url(#hzBlur)" />
          <ellipse cx="1180" cy="760" rx="160" ry="18" fill="#bfefff" opacity="0.3" filter="url(#hzBlur)" />
          <ellipse cx="300" cy="900" rx="200" ry="22" fill="currentColor" opacity="0.3" filter="url(#hzBlur)" />
        </svg>
        <div className={s.vignette} />
      </div>

      <div
        className={s.stageRegion}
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
              manual(() => step(1), say(active + 1));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              manual(() => step(-1), say(active - 1));
            }
          }}
          onPanStart={() => {
            anim.current?.stop();
            dragging.current = true;
            dragged.current = true;
            setPlaying(false);
          }}
          onPan={(_, info) => {
            // Drag along the diagonal: rightward or upward brings the next window forward.
            const along = info.delta.x * 0.85 - info.delta.y * 0.5;
            position.set(position.get() - along / (geo.current.w * (geo.current.mobile ? 0.6 : 0.42)));
          }}
          onPanEnd={(_, info) => {
            dragging.current = false;
            const v = info.velocity.x * 0.85 - info.velocity.y * 0.5;
            const fling = -v / (geo.current.w * 0.9);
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
                geo={geo}
                active={i === active}
                onSelect={(idx) => {
                  if (dragged.current) return;
                  manual(() => select(idx), say(idx));
                }}
              />
            ))}
          </div>
        </motion.div>

        <div className={s.feature}>
          <svg className={s.connector} viewBox="0 0 110 104" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 2 L 52 72 H 108" fill="none" stroke="#e8d3a3" strokeWidth="1.4" vectorEffect="non-scaling-stroke" opacity="0.85" />
            <circle cx="2" cy="2" r="2.5" fill="#e8d3a3" />
          </svg>
          <h2 key={app.id} className={`${s.title} ${s.swap}`}>
            {app.name}
          </h2>
          {app.caseStudy ? (
            <Link href={app.caseStudy} className={s.explore}>
              Explore work <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <a href={inquiryMailto(app.name)} className={s.explore}>
              Discuss this project <span aria-hidden="true">→</span>
            </a>
          )}
          <div className={s.controls}>
            <button type="button" className={s.ctrl} aria-label="Previous application" onClick={() => manual(() => step(-1), say(active - 1))}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className={s.ticks}>
              {APPS.map((a, i) => (
                <button key={a.id} type="button" className={s.tick} aria-label={`Show ${a.name}`} aria-current={i === active ? "true" : undefined} onClick={() => manual(() => select(i), say(i))}>
                  {i === active && <motion.span className={s.tickFill} style={{ scaleX: playing ? progress : 1 }} aria-hidden="true" />}
                </button>
              ))}
            </div>
            <button type="button" className={s.ctrl} aria-label="Next application" onClick={() => manual(() => step(1), say(active + 1))}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className={s.ctrl} aria-label={playing ? "Pause automatic rotation" : "Start automatic rotation"} aria-pressed={!playing} onClick={() => setPlaying((p) => !p)}>
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor" /><rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor" /></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9l7.5-4.5z" fill="currentColor" /></svg>
              )}
            </button>
          </div>
        </div>
        <p className={s.srOnly} aria-live="polite">
          {announce}
        </p>
      </div>
    </>
  );
}
