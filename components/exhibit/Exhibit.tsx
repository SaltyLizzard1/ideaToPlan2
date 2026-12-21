"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import s from "./exhibit.module.css";
import { APPS as ALL_APPS, type AppId, type FeaturedApp } from "@/components/coverflow/apps";
import { AnalyticsScreen, MediaScreen, N8nScreen, PlanningScreen, QylatSiteScreen } from "@/components/coverflow/AppScreens";
import { inquiryMailto } from "@/lib/inquiry";

// The approved concept as a working scene.
//
// One continuous value, `position`, places every window on the exhibition
// path. Autoplay drives it along a choreographed curve: during the hold the
// whole arrangement drifts slowly along the diagonal while the front window's
// demonstration plays, then the windows travel one place along the path
// together. Lighting, edge glow and the connector line are all computed from
// the same value every frame, so they move with the windows, not after them.

const PLACEHOLDER: Record<AppId, ReactNode> = {
  analytics: <AnalyticsScreen />,
  planning: <PlanningScreen />,
  n8n: <N8nScreen />,
  media: <MediaScreen />,
  qylat: <QylatSiteScreen />,
};

/** Ring order as in the concept: workflow studio left of analytics, media to its right. */
const ORDER: AppId[] = ["analytics", "media", "qylat", "planning", "n8n"];
const APPS: FeaturedApp[] = ORDER.map((id) => ALL_APPS.find((a) => a.id === id)!);

/** Environment tint per application, all within the concept's electric blues. */
const ACCENT: Record<AppId, { light: string; glow: string }> = {
  analytics: { light: "#2F8FFF", glow: "rgba(60, 200, 245, 0.6)" },
  planning: { light: "#3D62FF", glow: "rgba(110, 140, 255, 0.6)" },
  n8n: { light: "#5B4FF0", glow: "rgba(139, 124, 255, 0.6)" },
  media: { light: "#1AA9D8", glow: "rgba(70, 220, 230, 0.6)" },
  qylat: { light: "#2B7FE0", glow: "rgba(232, 211, 163, 0.5)" },
};

/* ───── Choreography ───── */
/** Front window holds while its demonstration plays. */
const HOLD_MS = 7600;
/** Then every window travels one place along the path. */
const MOVE_MS = 2600;
const CYCLE_MS = HOLD_MS + MOVE_MS;
/** Half the drift during a hold, in places along the path. */
const DRIFT = 0.065;
/** Discrete navigation (buttons, keys, ticks) uses the same travel feel. */
const NAV_TWEEN = { duration: 1.5, ease: [0.65, 0, 0.35, 1] as const };
const FLING_SPRING = { type: "spring", stiffness: 70, damping: 19, mass: 1.1 } as const;

/**
 * Position within one autoplay cycle, u in [0, 1): a slow, constant drift from
 * -DRIFT to +DRIFT, then a Hermite curve to 1 - DRIFT whose end slopes match
 * the drift, so there is never a stop or a jerk between hold and travel.
 */
function cycleCurve(u: number): number {
  const h = HOLD_MS / CYCLE_MS;
  if (u < h) return -DRIFT + (2 * DRIFT * u) / h;
  const w = (u - h) / (1 - h);
  const m = ((2 * DRIFT) / h) * (1 - h);
  const w2 = w * w;
  const w3 = w2 * w;
  return (2 * w3 - 3 * w2 + 1) * DRIFT + (w3 - 2 * w2 + w) * m + (-2 * w3 + 3 * w2) * (1 - DRIFT) + (w3 - w2) * m;
}

const N = APPS.length;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const wrap = (o: number) => mod(o + N / 2, N) - N / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* The exhibition path: each property at offsets -2..2 from the front,
   interpolated in between. Lengths are fractions of the stage width. */
type Path = {
  px: number; py: number; cw: number;
  x: number[]; y: number[]; z: number[]; ry: number[]; rx: number[]; rz: number[]; sc: number[]; op: number[]; shade: number[];
};
const DESKTOP: Path = {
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
const MOBILE: Path = {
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

function mixHex(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(", ")})`;
}

type Geo = { w: number; path: Path; mobile: boolean };

/* ───────────── One window ───────────── */

function Slide({
  app,
  index,
  position,
  geo,
  active,
  onSelect,
  cornerRef,
}: {
  app: FeaturedApp;
  index: number;
  position: MotionValue<number>;
  geo: React.RefObject<Geo>;
  active: boolean;
  onSelect: (i: number) => void;
  cornerRef: (el: HTMLSpanElement | null) => void;
}) {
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
  // Illumination follows the window's distance from the front, continuously.
  const lit = useTransform(offset, (o) => 0.22 + 0.78 * clamp01(1 - Math.abs(o) * 1.15));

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
      <div className={s.window}>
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
        <motion.span className={s.edge} style={{ opacity: lit }} aria-hidden="true" />
        <motion.span className={s.rim} style={{ opacity: lit }} aria-hidden="true" />
      </div>
      <motion.span className={s.halo} style={{ opacity: lit }} aria-hidden="true" />
      {/* Where the connector line starts: low on the window's right edge, wherever it is on screen. */}
      <span ref={cornerRef} className={s.corner} aria-hidden="true" />
      {!active && <button type="button" className={s.slideBtn} tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} />}
    </motion.div>
  );
}

/* ───────────── The exhibition ───────────── */

export default function Exhibit() {
  const regionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const corners = useRef<(HTMLSpanElement | null)[]>([]);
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

  // Connector line, drawn from the front window's corner to the title.
  const lineD = useMotionValue("M0 0");
  const lineX = useMotionValue(0);
  const lineY = useMotionValue(0);
  const lineOpacity = useMotionValue(0);

  // Lighting tint, blended between neighbouring applications as they travel.
  const ambient = useTransform(position, (p) => {
    const f = Math.floor(p);
    const t = p - f;
    const e = t * t * (3 - 2 * t);
    return mixHex(ACCENT[APPS[mod(f, N)].id].light, ACCENT[APPS[mod(f + 1, N)].id].light, e);
  });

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

  const updateConnector = useCallback(() => {
    const region = regionRef.current;
    const title = titleRef.current;
    if (!region || !title || geo.current.mobile) {
      lineOpacity.set(0);
      return;
    }
    const p = position.get();
    const corner = corners.current[mod(Math.round(p), N)];
    if (!corner) return;
    const R = region.getBoundingClientRect();
    const c = corner.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    const x1 = c.left - R.left;
    const y1 = c.top - R.top;
    const x2 = t.left - R.left - 14;
    const y2 = t.top - R.top + t.height * 0.55;
    // Diagonal down from the corner, then level into the title.
    const kx = Math.max(x1 + 10, Math.min(x2 - 36, x1 + (y2 - y1)));
    if (x2 - kx < 12 || y2 <= y1) {
      lineOpacity.set(0);
      return;
    }
    lineD.set(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${kx.toFixed(1)} ${y2.toFixed(1)} H${x2.toFixed(1)}`);
    lineX.set(x1);
    lineY.set(y1);
    // Visible only while a window is in front; it fades out as the windows travel.
    const away = Math.abs(p - Math.round(p));
    lineOpacity.set(clamp01(1 - (away - DRIFT - 0.01) / 0.1));
  }, [lineD, lineOpacity, lineX, lineY, position]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const mobile = w < 900;
      const path = mobile ? MOBILE : DESKTOP;
      // On frames narrower than the concept's 16:9, ease the front window left
      // so its corner stays clear of the title.
      const shift = mobile ? 0 : Math.max(0, Math.min(0.035, (1.78 - w / h) * 0.18));
      geo.current = { w, path, mobile };
      setLayout({ px: (path.px - shift) * w, py: path.py * h, cw: path.cw * w });
      position.set(position.get());
      requestAnimationFrame(updateConnector);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [position, updateConnector]);

  useMotionValueEvent(position, "change", (v) => {
    const i = mod(Math.round(v), N);
    setActive((prev) => (prev === i ? prev : i));
    updateConnector();
  });

  // The title re-renders when the front window changes; re-aim the line at it.
  useEffect(() => {
    const r = requestAnimationFrame(updateConnector);
    return () => cancelAnimationFrame(r);
  }, [active, updateConnector]);

  /* ───── Discrete navigation ───── */
  const goTo = useCallback(
    (to: number, how: "tween" | "spring" = "tween") => {
      anim.current?.stop();
      target.current = to;
      if (reduced) {
        position.set(to);
        return;
      }
      anim.current = animate(position, to, how === "tween" ? NAV_TWEEN : FLING_SPRING);
    },
    [position, reduced]
  );
  const step = useCallback((by: number) => goTo(target.current + by), [goTo]);
  const select = useCallback((i: number) => goTo(target.current + Math.round(wrap(i - mod(target.current, N)))), [goTo]);
  const say = (i: number) => `${APPS[mod(i, N)].name}, ${mod(i, N) + 1} of ${N}`;
  const manual = useCallback(
    (fn: () => void, label?: string) => {
      setPlaying(false);
      if (!anim.current) target.current = Math.round(position.get());
      fn();
      if (label) setAnnounce(label);
    },
    [position]
  );

  /* ───── Autoplay choreography ───── */
  useEffect(() => {
    if (!playing || hovered || focused || reduced) {
      // Paused: settle on the nearest window without a jump.
      if (!dragging.current && !anim.current) {
        const r = Math.round(position.get());
        target.current = r;
        if (Math.abs(position.get() - r) > 0.001) {
          anim.current = reduced ? null : animate(position, r, { duration: 0.9, ease: [0.33, 0, 0.2, 1] });
          if (reduced) position.set(r);
        }
      }
      return;
    }
    anim.current?.stop();
    anim.current = null;
    // Join the curve at the point in the hold that matches where the windows
    // already are, so playback never starts by moving backwards.
    const from = position.get();
    let base = Math.round(from);
    let t = clamp01((from - base + DRIFT) / (2 * DRIFT)) * HOLD_MS;
    const blendMs = 900;
    let blendT = 0;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // Real elapsed time, so slow devices keep the same timing; the cap only
      // absorbs a long stall, such as returning to a background tab.
      const dt = Math.min(250, now - last);
      last = now;
      if (!document.hidden && !dragging.current) {
        t += dt;
        if (t >= CYCLE_MS) {
          t -= CYCLE_MS;
          base += 1;
        }
        let p = base + cycleCurve(t / CYCLE_MS);
        if (blendT < blendMs) {
          blendT += dt;
          const k = clamp01(blendT / blendMs);
          const e = k * k * (3 - 2 * k);
          p = from + (p - from) * e;
        }
        target.current = base;
        position.set(p);
        progress.set(clamp01(t / HOLD_MS));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, hovered, focused, reduced, position, progress]);

  const app = APPS[active];
  const stageVars = (layout
    ? { "--px": `${layout.px}px`, "--py": `${layout.py}px`, "--cw": `${layout.cw}px` }
    : { "--px": "50.5%", "--py": "56.5%", "--cw": "44vw" }) as CSSProperties;

  return (
    <>
      <motion.div className={s.lights} style={{ color: ambient }} aria-hidden="true">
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
      </motion.div>

      <div
        ref={regionRef}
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
            anim.current = null;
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
            goTo(Math.round(position.get() + Math.max(-2, Math.min(2, fling))), "spring");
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
                cornerRef={(el) => {
                  corners.current[i] = el;
                }}
                onSelect={(idx) => {
                  if (dragged.current) return;
                  manual(() => select(idx), say(idx));
                }}
              />
            ))}
          </div>
        </motion.div>

        <svg className={s.connectorLayer} aria-hidden="true">
          <motion.path d={lineD} style={{ opacity: lineOpacity }} fill="none" stroke="#e8d3a3" strokeWidth="1.4" />
          <motion.circle cx={lineX} cy={lineY} r="2.8" style={{ opacity: lineOpacity }} fill="#e8d3a3" />
        </svg>

        <div className={s.feature}>
          <h2 ref={titleRef} key={app.id} className={`${s.title} ${s.swap}`}>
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
