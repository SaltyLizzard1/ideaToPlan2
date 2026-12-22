"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import s from "@/components/exhibit/exhibit.module.css";
import d from "./exhibit3d.module.css";
import AnalyticsBreakout from "./AnalyticsBreakout";
import { StairMark } from "@/components/exhibit/ExhibitLogo";
import { APPS as ALL_APPS, type AppId, type FeaturedApp } from "@/components/coverflow/apps";
import { AnalyticsScreen, MediaScreen, N8nScreen, PlanningScreen, QylatSiteScreen } from "@/components/coverflow/AppScreens";
import { inquiryMailto } from "@/lib/inquiry";

// Proof of concept: the approved exhibit, with the QYLAT Analytics window
// as a physical display (thin aluminium lid with real thickness) whose chart
// breaks out into the space in front of it while it is in the foreground.
//
// Carousel mechanics are the approved exhibit's. One frame loop now runs
// autoplay, the breakout envelope and the display's tilt together, so the
// breakout always rises after the display arrives and retracts before it
// leaves, whether the move comes from autoplay or from the visitor.

const PLACEHOLDER: Record<AppId, ReactNode> = {
  analytics: <AnalyticsScreen />,
  planning: <PlanningScreen />,
  n8n: <N8nScreen />,
  media: <MediaScreen />,
  qylat: <QylatSiteScreen />,
};

/** Applications that get the physical display and the breakout in this proof of concept. */
const PHYSICAL: AppId = "analytics";

const ORDER: AppId[] = ["analytics", "media", "qylat", "planning", "n8n"];
const APPS: FeaturedApp[] = ORDER.map((id) => ALL_APPS.find((a) => a.id === id)!);

const ACCENT: Record<AppId, { light: string; glow: string }> = {
  analytics: { light: "#2F8FFF", glow: "rgba(60, 200, 245, 0.6)" },
  planning: { light: "#3D62FF", glow: "rgba(110, 140, 255, 0.6)" },
  n8n: { light: "#5B4FF0", glow: "rgba(139, 124, 255, 0.6)" },
  media: { light: "#1AA9D8", glow: "rgba(70, 220, 230, 0.6)" },
  qylat: { light: "#2B7FE0", glow: "rgba(232, 211, 163, 0.5)" },
};

/* ───── Choreography (as approved) ───── */
const HOLD_MS = 7600;
const MOVE_MS = 2600;
const CYCLE_MS = HOLD_MS + MOVE_MS;
const DRIFT = 0.065;
const NAV_TWEEN = { duration: 1.5, ease: [0.65, 0, 0.35, 1] as const };
const FLING_SPRING = { type: "spring", stiffness: 70, damping: 19, mass: 1.1 } as const;

function cycleCurve(u: number): number {
  const h = HOLD_MS / CYCLE_MS;
  if (u < h) return -DRIFT + (2 * DRIFT * u) / h;
  const w = (u - h) / (1 - h);
  const m = ((2 * DRIFT) / h) * (1 - h);
  const w2 = w * w;
  const w3 = w2 * w;
  return (2 * w3 - 3 * w2 + 1) * DRIFT + (w3 - 2 * w2 + w) * m + (-2 * w3 + 3 * w2) * (1 - DRIFT) + (w3 - w2) * m;
}

/* ───── Breakout timing within a hold (fractions of HOLD_MS) ───── */
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Rises after the display has arrived, holds, and is fully back in the screen before the move. */
const breakoutEnvelope = (ph: number) => (ph >= 1 ? 0 : smooth(0.07, 0.25, ph) * (1 - smooth(0.8, 0.95, ph)));

const N = APPS.length;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const wrap = (o: number) => mod(o + N / 2, N) - N / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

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
  yaw,
  pitch,
  bo,
  boActive,
  geo,
  active,
  onSelect,
  cornerRef,
}: {
  app: FeaturedApp;
  index: number;
  position: MotionValue<number>;
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  bo: MotionValue<number>;
  boActive: boolean;
  geo: React.RefObject<Geo>;
  active: boolean;
  onSelect: (i: number) => void;
  cornerRef: (el: HTMLSpanElement | null) => void;
}) {
  const physical = app.id === PHYSICAL;
  const offset = useTransform(position, (p) => wrap(index - p));
  /** 1 for the window in front, 0 away from it: only the front window tilts. */
  const front = (o: number) => clamp01(1 - Math.abs(o) * 2.2);
  const transform = useTransform([offset, yaw, pitch], ([o, yw, pt]: number[]) => {
    const { w, path } = geo.current;
    const f = front(o);
    const x = sample(path.x, o) * w;
    const y = sample(path.y, o) * w;
    const z = sample(path.z, o);
    return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(sample(path.ry, o) + yw * f).toFixed(2)}deg) rotateX(${(sample(path.rx, o) + pt * f).toFixed(2)}deg) rotateZ(${sample(path.rz, o).toFixed(2)}deg) scale(${sample(path.sc, o).toFixed(4)})`;
  });
  // The lid's edges catch the light according to how far the display is turned.
  const ryEff = useTransform([offset, yaw], ([o, yw]: number[]) => sample(geo.current.path.ry, o) + yw * front(o));
  const opacity = useTransform(offset, (o) => (Math.abs(o) >= 2 ? 0 : sample(geo.current.path.op, o)));
  const zIndex = useTransform(offset, (o) => Math.round(100 - Math.abs(o) * 10 - (o > 0 ? 3 : 0)));
  const shade = useTransform(offset, (o) => sample(geo.current.path.shade, o));
  const visibility = useTransform(offset, (o) => (Math.abs(o) >= 2 ? "hidden" : "visible"));
  const lit = useTransform(offset, (o) => 0.22 + 0.78 * clamp01(1 - Math.abs(o) * 1.15));

  // The breakout sits exactly over the application screen, measured in the lid's own (untransformed) coordinates.
  const lidRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [screenBox, setScreenBox] = useState<{ left: number; top: number; width: number } | null>(null);
  useLayoutEffect(() => {
    if (!physical) return;
    const lid = lidRef.current;
    const scr = screenRef.current;
    if (!lid || !scr) return;
    const measure = () => {
      let left = 0;
      let top = 0;
      let el: HTMLElement | null = scr;
      while (el && el !== lid) {
        left += el.offsetLeft;
        top += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      setScreenBox({ left, top, width: scr.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(lid);
    return () => ro.disconnect();
  }, [physical]);

  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  const windowEl = (
    <div className={physical ? `${s.window} ${d.screenWindow}` : s.window}>
      <div className={s.bar}>
        <span className={s.lights3} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.address}>{app.address}</span>
        {!app.recording && <span className={s.tag}>Placeholder</span>}
      </div>
      <div ref={screenRef} className={s.screen}>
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
  );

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
      {physical ? (
        <motion.div className={d.device} style={{ "--ry": ryEff, "--bo": bo } as unknown as CSSProperties}>
          <div ref={lidRef} className={d.lid}>
            <div className={d.housing}>
              <div className={d.bezel}>
                <span className={d.camera} aria-hidden="true" />
                {windowEl}
              </div>
            </div>
            {screenBox && (
              <div
                data-bo-active={boActive ? "true" : "false"}
                style={{ position: "absolute", left: screenBox.left, top: screenBox.top, width: screenBox.width, aspectRatio: "16 / 10", transformStyle: "preserve-3d", "--u": screenBox.width / 1280 } as CSSProperties}
              >
                <AnalyticsBreakout />
              </div>
            )}
          </div>
          <span className={`${d.face} ${d.faceLeft}`} aria-hidden="true" />
          <span className={`${d.face} ${d.faceRight}`} aria-hidden="true" />
          <span className={`${d.face} ${d.faceTop}`} aria-hidden="true" />
          <span className={`${d.face} ${d.faceBottom}`} aria-hidden="true" />
          <span className={d.back} aria-hidden="true">
            <StairMark className={d.backMark} />
          </span>
        </motion.div>
      ) : (
        windowEl
      )}
      <motion.span className={s.halo} style={{ opacity: lit }} aria-hidden="true" />
      <span ref={cornerRef} className={s.corner} aria-hidden="true" />
      {!active && <button type="button" className={s.slideBtn} tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} />}
    </motion.div>
  );
}

/* ───────────── The exhibition ───────────── */

type Fx = "auto" | "full" | "lite";

export default function Exhibit3D() {
  const regionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const corners = useRef<(HTMLSpanElement | null)[]>([]);
  // Start at the beginning of a hold, so the first breakout plays in full.
  const position = useMotionValue(-DRIFT);
  const progress = useMotionValue(0);
  const bo = useMotionValue(0);
  const yaw = useMotionValue(0);
  const pitch = useMotionValue(0);
  const geo = useRef<Geo>({ w: 1440, path: DESKTOP, mobile: false });
  const [layout, setLayout] = useState<{ px: number; py: number; cw: number } | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [lite, setLite] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [boActive, setBoActive] = useState(false);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const target = useRef(0);
  const dragging = useRef(false);
  const dragged = useRef(false);
  const pending = useRef<(() => void) | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const fx = useRef<Fx>("auto");

  const lineD = useMotionValue("M0 0");
  const lineX = useMotionValue(0);
  const lineY = useMotionValue(0);
  const lineOpacity = useMotionValue(0);

  const ambient = useTransform(position, (p) => {
    const f = Math.floor(p);
    const t = p - f;
    const e = t * t * (3 - 2 * t);
    return mixHex(ACCENT[APPS[mod(f, N)].id].light, ACCENT[APPS[mod(f + 1, N)].id].light, e);
  });

  // ?fx=full or ?fx=lite overrides the automatic capability check (for review and testing).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("fx");
    if (q === "full" || q === "lite") fx.current = q;
    if (q === "lite") setLite(true);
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
    const kx = Math.max(x1 + 10, Math.min(x2 - 36, x1 + (y2 - y1)));
    if (x2 - kx < 12 || y2 <= y1) {
      lineOpacity.set(0);
      return;
    }
    lineD.set(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${kx.toFixed(1)} ${y2.toFixed(1)} H${x2.toFixed(1)}`);
    lineX.set(x1);
    lineY.set(y1);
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
  useEffect(() => {
    const r = requestAnimationFrame(updateConnector);
    return () => cancelAnimationFrame(r);
  }, [active, updateConnector]);

  /* ───── Navigation ───── */
  const goTo = useCallback(
    (to: number, how: "tween" | "spring" = "tween") => {
      anim.current?.stop();
      target.current = to;
      if (reduced) {
        position.set(to);
        anim.current = null;
        return;
      }
      const controls = animate(position, to, how === "tween" ? NAV_TWEEN : FLING_SPRING);
      anim.current = controls;
      controls.then(() => {
        if (anim.current === controls) anim.current = null;
      });
    },
    [position, reduced]
  );
  const step = useCallback((by: number) => goTo(target.current + by), [goTo]);
  const select = useCallback((i: number) => goTo(target.current + Math.round(wrap(i - mod(target.current, N)))), [goTo]);
  const say = (i: number) => `${APPS[mod(i, N)].name}, ${mod(i, N) + 1} of ${N}`;
  /** Manual moves wait for any breakout to retract into the screen first. */
  const manual = useCallback(
    (fn: () => void, label?: string) => {
      setPlaying(false);
      if (!anim.current) target.current = Math.round(position.get());
      if (label) setAnnounce(label);
      if (bo.get() > 0.04) pending.current = fn;
      else fn();
    },
    [bo, position]
  );

  /* ───── One frame loop: autoplay, breakout and tilt ───── */
  const live = useRef({ playing, hovered, focused, reduced, lite, boActive });
  live.current = { playing, hovered, focused, reduced, lite, boActive };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const auto = { on: false, base: 0, t: 0, from: 0, blendT: 0 };
    const probe = { n: 0, sum: 0, done: false };
    const loop = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      const L = live.current;
      const hidden = document.hidden;

      // Capability check: if the first frames are slow, fall back to the lightweight display.
      if (!probe.done && !hidden && fx.current === "auto") {
        probe.sum += dt;
        probe.n += 1;
        if (probe.n >= 90) {
          probe.done = true;
          if (probe.sum / probe.n > 30) setLite(true);
        }
      }

      const autoplaying = L.playing && !L.hovered && !L.focused && !L.reduced;
      let ph = -1;
      if (!hidden && !dragging.current) {
        if (autoplaying) {
          if (!auto.on) {
            anim.current?.stop();
            anim.current = null;
            pending.current = null;
            auto.on = true;
            auto.from = position.get();
            auto.base = Math.round(auto.from);
            auto.t = clamp01((auto.from - auto.base + DRIFT) / (2 * DRIFT)) * HOLD_MS;
            auto.blendT = 0;
          }
          auto.t += dt;
          if (auto.t >= CYCLE_MS) {
            auto.t -= CYCLE_MS;
            auto.base += 1;
          }
          let p = auto.base + cycleCurve(auto.t / CYCLE_MS);
          if (auto.blendT < 900) {
            auto.blendT += dt;
            const k = clamp01(auto.blendT / 900);
            p = auto.from + (p - auto.from) * k * k * (3 - 2 * k);
          }
          target.current = auto.base;
          position.set(p);
          progress.set(clamp01(auto.t / HOLD_MS));
          ph = auto.t < HOLD_MS ? auto.t / HOLD_MS : 1;
        } else if (auto.on) {
          // Autoplay just stopped: settle on the nearest window.
          auto.on = false;
          if (!anim.current && !pending.current) {
            const r = Math.round(position.get());
            if (Math.abs(position.get() - r) > 0.001) goTo(r);
          }
        }
      }

      // Breakout and tilt for the window in front.
      const p = position.get();
      const frontApp = APPS[mod(Math.round(p), N)].id;
      const capable = !L.reduced && !L.lite;
      let boTarget = 0;
      let yawTarget = 0;
      let pitchTarget = 0;
      if (frontApp === PHYSICAL && capable) {
        if (auto.on && ph >= 0) {
          boTarget = breakoutEnvelope(ph);
        } else {
          const settled = !dragging.current && !anim.current && Math.abs(p - target.current) < 0.01;
          boTarget = settled && !pending.current ? 1 : 0;
        }
      }
      if (L.hovered && !L.reduced) {
        // Pointer tilt: lets the visitor turn the front display and see its depth.
        yawTarget += pointer.current.x * -14;
        pitchTarget = pointer.current.y * 8;
      }
      if (auto.on) bo.set(boTarget);
      else bo.set(bo.get() + (boTarget - bo.get()) * (1 - Math.exp(-dt / (boTarget > bo.get() ? 420 : 200))));
      // Toggle the pulse animation on the line graph when the breakout is active.
      const nowActive = bo.get() > 0.3;
      if (nowActive !== live.current.boActive) setBoActive(nowActive);
      const k = 1 - Math.exp(-dt / 320);
      yaw.set(auto.on && !L.hovered ? yawTarget : yaw.get() + (yawTarget - yaw.get()) * k);
      pitch.set(pitch.get() + (pitchTarget - pitch.get()) * k);

      // A manual move waits until the breakout is back inside the screen.
      if (pending.current && bo.get() < 0.04) {
        const fn = pending.current;
        pending.current = null;
        fn();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [bo, goTo, pitch, position, progress, yaw]);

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
      </motion.div>

      <div
        ref={regionRef}
        className={s.stageRegion}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured applications"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          pointer.current = { x: 0, y: 0 };
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
        }}
        onFocus={(e) => {
          // Pause for keyboard focus only. A mouse click on Play also focuses the
          // button, and treating that as focus would stop the autoplay it just started.
          if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
        }}
      >
        <motion.div
          ref={stageRef}
          className={`${s.stage} ${lite ? d.lite : ""}`}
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
            pending.current = null;
            dragging.current = true;
            dragged.current = true;
            setPlaying(false);
          }}
          onPan={(_, info) => {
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
                yaw={yaw}
                pitch={pitch}
                bo={bo}
                boActive={boActive}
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
