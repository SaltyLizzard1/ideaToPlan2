"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import s from "@/components/exhibit/exhibit.module.css";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import c from "./carousel.module.css";
import AnalyticsBreakout from "@/components/exhibit3d/AnalyticsBreakout";
import PlanningBreakout from "@/components/exhibit3d/PlanningBreakout";
import QylatBreakout from "@/components/exhibit3d/QylatBreakout";
import MediaBreakoutStaggered from "./MediaBreakoutStaggered";
import N8nBreakoutOnce from "./N8nBreakoutOnce";
import { cssTransform, labStats, layoutGeo, poseOf, project, type Geo } from "@/components/analytics-lab/timeline";
import { APPS as ALL_APPS, type AppId, type FeaturedApp } from "@/components/coverflow/apps";
import { AnalyticsScreen, MediaScreen, N8nScreen, PlanningScreen, QylatSiteScreen } from "@/components/coverflow/AppScreens";
import { inquiryMailto } from "@/lib/inquiry";
import { CAPABILITIES } from "./capabilities";

// The approved five-display carousel (components/exhibit3d/Exhibit3D.tsx, left
// untouched) with the approved optimizations:
//   A  the breakout exists only on the display in front, added and removed while flat
//   B  only the display in front has a floor reflection; it fades with the move
//   C  lite mode does not render the breakout, side faces or reflection
//   D  a display that is out of view renders no faces and is not painted
//   E  the n8n pulse runs once
// Per-frame values are written only where they are used, and values that feed
// painting (not just compositing) stay constant while a display is resting.

const PLACEHOLDER: Record<AppId, ReactNode> = {
  analytics: <AnalyticsScreen />,
  planning: <PlanningScreen />,
  n8n: <N8nScreen />,
  media: <MediaScreen />,
  qylat: <QylatSiteScreen />,
};

const BREAKOUT: Record<AppId, ReactNode> = {
  analytics: <AnalyticsBreakout />,
  n8n: null,
  planning: <PlanningBreakout />,
  media: <MediaBreakoutStaggered />,
  qylat: <QylatBreakout />,
};

/** Optional replacements for a display's drawing and breakout. Without one, this is the benchmark baseline. */
export type Kit = { screens: Partial<Record<AppId, ReactNode>>; breakouts: Partial<Record<AppId, (run: boolean, playing: boolean) => ReactNode>>;
  /** Extra time in front for a display whose story needs it, in ms. Without it the timing is the baseline's. */
  linger?: Partial<Record<AppId, number>>;
  /** Proposed wording for a display, for review. Approved wording lives in capabilities.ts. */
  copy?: Partial<Record<AppId, { title: string; value: string; evidence: string }>>;
};

/**
 * Optional behaviour for review (December 2026): displays rest completely still,
 * ignore the mouse until clicked, carry their title, and open when clicked.
 * Without it the engine is the approved one, unchanged.
 */
export type Steady = { opened: AppId | null; onOpen: (id: AppId, from: HTMLElement) => void };
/** Room for a readable title above each screen, in px. */
const titleBar = (vw: number) => Math.max(30, Math.min(50, 0.031 * vw));
const STEADY_MOVE_MS = 1900;
const STEADY_TWEEN = { duration: 0.95, ease: [0.45, 0, 0.15, 1] as const };
/** Takes over a movement already under way without a change of speed. */
const STEADY_SPRING = { type: "spring", stiffness: 60, damping: 16, mass: 1 } as const;
/** A click with an unsteady hand is still a click. */
const DRAG_PX = 14;

export const ORDER: AppId[] = ["analytics", "media", "qylat", "planning", "n8n"];
const APPS: FeaturedApp[] = ORDER.map((id) => ALL_APPS.find((a) => a.id === id)!);

const ACCENT: Record<AppId, { light: string; glow: string }> = {
  analytics: { light: "#2F8FFF", glow: "rgba(60, 200, 245, 0.6)" },
  planning: { light: "#3D62FF", glow: "rgba(110, 140, 255, 0.6)" },
  n8n: { light: "#5B4FF0", glow: "rgba(139, 124, 255, 0.6)" },
  media: { light: "#1AA9D8", glow: "rgba(70, 220, 230, 0.6)" },
  qylat: { light: "#2B7FE0", glow: "rgba(232, 211, 163, 0.5)" },
};

/** Where the connector leaves the display's right edge, from its centre. */
const CORNER = 0.08;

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

/** Still for the whole hold, then one move that starts and ends at rest. */
function steadyCurve(t: number): number {
  const w = clamp01((t - HOLD_MS) / STEADY_MOVE_MS);
  return w * w * w * (w * (w * 6 - 15) + 10);
}

/* ───── Breakout timing within a hold (fractions of HOLD_MS) ───── */
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Rises after the display has arrived, holds, and is fully back in the screen before the move. */
const OUT_FROM = 0.25 * HOLD_MS, OUT_TO = 0.8 * HOLD_MS;
const breakoutEnvelope = (ph: number) => (ph >= 1 ? 0 : smooth(0.07, 0.25, ph) * (1 - smooth(0.8, 0.95, ph)));

const N = APPS.length;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const wrap = (o: number) => mod(o + N / 2, N) - N / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function mixHex(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(", ")})`;
}

/** Beyond this offset a display is entirely outside the frame. */
const OUT_OF_VIEW = 1.9;
/** 0 while resting in front, 1 while resting at the side; constant during the slow drift. */
const away = (o: number) => clamp01((Math.abs(o) - 0.07) / 0.86);
const step = (v: number, n: number) => Math.round(v * n) / n;

/* ───────────── One window ───────────── */

function Slide({
  app, index, position, yaw, pitch, bo, rev, lean, geo, box, active, out, run, bare, playing, kit, steady, onSelect,
}: {
  app: FeaturedApp;
  index: number;
  position: MotionValue<number>;
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  bo: MotionValue<number>;
  /** Bumped when the layout changes. */
  rev: MotionValue<number>;
  /** 0 full, 1 lite: fades what lite mode removes. */
  lean: MotionValue<number>;
  geo: React.RefObject<Geo | null>;
  box: Geo | null;
  active: boolean;
  /** This display owns the breakout. */
  out: boolean;
  run: boolean;
  bare: boolean;
  /** Autoplay is on (not paused by the visitor). */
  playing: boolean;
  kit?: Kit;
  steady?: Steady;
  onSelect: (i: number) => void;
}) {
  const offset = useTransform(position, (p) => wrap(index - p));
  const transform = useTransform([offset, yaw, pitch, rev], ([o, yw, pt]: number[]) => (geo.current ? cssTransform(poseOf(geo.current, { o, bo: 0, yaw: yw, pitch: pt })) : "none"));
  const ry = useTransform([offset, yaw, rev], ([o, yw]: number[]) => (geo.current ? step(poseOf(geo.current, { o, bo: 0, yaw: yw, pitch: 0 }).ry, 2) : 13));
  const opacity = useTransform(offset, (o) => clamp01((OUT_OF_VIEW - Math.abs(o)) / (OUT_OF_VIEW - 1)));
  const visibility = useTransform(offset, (o) => (Math.abs(o) >= OUT_OF_VIEW ? "hidden" : "visible"));
  const zIndex = useTransform(offset, (o) => Math.round(100 - Math.abs(o) * 10 - (o > 0 ? 3 : 0)));
  // Painted into the window, so stepped rather than continuous.
  const shade = useTransform(offset, (o) => { const a = Math.abs(o); return a <= 1.07 ? step(away(o) * 0.04, 100) : step(0.04 + clamp01((a - 1.07) / 0.83) * 0.51, 20); });
  const lit = useTransform(offset, (o) => step(0.22 + 0.72 * clamp01(1 - away(o) * 1.15), 20));
  // Composited on its own, so it can be smooth.
  const halo = useTransform(offset, (o) => 0.22 + 0.72 * clamp01(1 - away(o) * 1.15));
  const rf = useTransform([offset, lean], ([o, l]: number[]) => step(clamp01(1 - (Math.abs(o) - 0.07) / 0.4) * (1 - l), 50));
  const faces = useTransform(lean, (l) => 1 - l);

  const near = (o: number) => (Math.abs(o) >= OUT_OF_VIEW ? "gone" : Math.abs(o) < 0.48 ? "front" : "side");
  const [place, setPlace] = useState(() => near(offset.get()));
  useMotionValueEvent(offset, "change", (o) => { const n = near(o); setPlace((was) => (was === n ? was : n)); });

  // The display on the left runs off the page, so its title sits further right.
  const leftOf = (o: number) => o < -0.5;
  const [left, setLeft] = useState(() => leftOf(offset.get()));
  useMotionValueEvent(offset, "change", (o) => { const n = leftOf(o); setLeft((was) => (was === n ? was : n)); });

  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  const title = (kit?.copy?.[app.id] ?? CAPABILITIES[app.id]).title;
  return (
    <motion.div
      className={`${s.slide} ${steady ? c.opens : ""}`}
      data-app={app.id}
      style={{ transform, opacity, zIndex, visibility, "--glow": ACCENT[app.id].glow } as unknown as CSSProperties}
      data-active={active ? "true" : "false"}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${N}: ${steady ? title : CAPABILITIES[app.id].title}. Portfolio: ${app.name}`}
      aria-hidden={!active}
    >
      <div className={d.device}>
        <div className={d.lid}>
          <motion.div className={`${d.housing} ${place === "front" && !bare ? c.mirror : c.plain}`} style={{ "--rf": rf } as unknown as CSSProperties}>
            <div className={d.bezel}>
              <span className={d.camera} aria-hidden="true" />
              <div className={`${s.window} ${d.screenWindow}`}>
                <div className={s.bar}>
                  <span className={s.lights3} aria-hidden="true"><i /><i /><i /></span>
                  {steady ? <span className={c.name} data-left={left ? "" : undefined}>{title}</span> : <span className={s.address}>{app.address}</span>}
                  {!app.recording && <span className={s.tag}>Placeholder</span>}
                  {steady && <svg className={c.expand} viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
                <div className={`${s.screen} ${c.screen}`}>
                  {app.recording ? (
                    <video ref={videoRef} src={app.recording.src} poster={app.recording.poster} muted loop playsInline preload="metadata" />
                  ) : (
                    <>
                      {kit?.screens[app.id] ?? PLACEHOLDER[app.id]}
                      <span className={s.note}>Temporary illustration · recording pending</span>
                    </>
                  )}
                </div>
                <span className={s.sheen} aria-hidden="true" />
                <motion.span className={s.shade} style={{ opacity: shade }} aria-hidden="true" />
                <motion.span className={s.edge} style={{ opacity: lit }} aria-hidden="true" />
                <motion.span className={s.rim} style={{ opacity: lit }} aria-hidden="true" />
              </div>
            </div>
          </motion.div>
          {out && box && (
            <motion.div className={c.breakoutBox} data-breakout={app.id} style={{ left: box.screen.x, top: box.screen.y, width: box.screen.w, height: box.screen.h, "--u": box.u, "--bo": bo } as unknown as CSSProperties}>
              {kit?.breakouts[app.id] ? kit.breakouts[app.id]!(run, playing) : app.id === "n8n" ? <N8nBreakoutOnce run={run} /> : BREAKOUT[app.id]}
            </motion.div>
          )}
        </div>
        {!bare && place !== "gone" && [d.faceLeft, d.faceRight, d.faceTop, d.faceBottom].map((f, i) => (
          <motion.span key={f} className={`${d.face} ${f}`} style={{ opacity: faces, ...(i < 2 ? { "--ry": ry } : {}) } as unknown as CSSProperties} aria-hidden="true" />
        ))}
      </div>
      <motion.span className={s.halo} style={{ opacity: halo }} aria-hidden="true" />
      {steady
        ? active && <button type="button" className={`${s.slideBtn} ${c.openBtn}`} aria-label={`Open ${title} full screen`} />
        : !active && <button type="button" className={s.slideBtn} tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} />}
    </motion.div>
  );
}

/* ───────────── The exhibition ───────────── */

type Fx = "auto" | "full" | "lite";

export default function OptimizedCarousel({ kit, steady }: { kit?: Kit; steady?: Steady } = {}) {
  const still = !!steady;
  const opened = steady?.opened ?? null;
  const regionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const position = useMotionValue(still ? 0 : -DRIFT);
  const progress = useMotionValue(0);
  const bo = useMotionValue(0);
  const yaw = useMotionValue(0);
  const pitch = useMotionValue(0);
  const rev = useMotionValue(0);
  const lean = useMotionValue(0);
  const geo = useRef<Geo | null>(null);
  const [layout, setLayout] = useState<Geo | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [lite, setLite] = useState(false);
  /** Lite mode has finished fading out what it removes. */
  const [bare, setBare] = useState(false);
  /** The display that holds the breakout, or -1. Changes only while the breakout is flat. */
  const [owner, setOwner] = useState(-1);
  const [run, setRun] = useState(false);
  const benching = useRef(false);
  const [announce, setAnnounce] = useState("");
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const target = useRef(0);
  const dragging = useRef(false);
  const dragged = useRef(false);
  /** The display that was pressed: a click belongs to it even if it has moved on by the release. */
  const pressed = useRef<AppId | null>(null);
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
    // Repaints every blurred light, so it changes in 16 steps per move and not at all while resting.
    const w = clamp01((t - 0.07) / 0.86);
    const e = step(w * w * (3 - 2 * w), 16);
    return mixHex(ACCENT[APPS[mod(f, N)].id].light, ACCENT[APPS[mod(f + 1, N)].id].light, e);
  });

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("fx");
    if (q === "full" || q === "lite") fx.current = q;
    if (q === "lite") {
      setLite(true);
      setBare(true);
      lean.set(1);
    }
    benching.current = new URLSearchParams(window.location.search).get("bench") !== null;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [lean]);

  // Lite mode arrives as a fade, never as a jump.
  useEffect(() => {
    if (!lite || bare) return;
    const a = animate(lean, 1, { duration: 0.7 });
    a.then(() => setBare(true));
    return () => a.stop();
  }, [lite, bare, lean]);

  // Where the title starts, measured when it changes rather than every frame.
  const titleAt = useRef<{ x: number; y: number } | null>(null);
  const updateConnector = useCallback(() => {
    const g = geo.current;
    const t = titleAt.current;
    if (!g || !t || g.mobile) {
      lineOpacity.set(0);
      return;
    }
    const p = position.get();
    const drift = p - Math.round(p);
    const [x1, y1] = project(g, poseOf(g, { o: -drift, bo: 0, yaw: yaw.get(), pitch: pitch.get() }), g.cw / 2, g.H * CORNER);
    const kx = Math.max(x1 + 10, Math.min(t.x - 36, x1 + (t.y - y1)));
    if (t.x - kx < 12 || t.y <= y1) {
      lineOpacity.set(0);
      return;
    }
    lineD.set(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${kx.toFixed(1)} ${t.y.toFixed(1)} H${t.x.toFixed(1)}`);
    lineX.set(x1);
    lineY.set(y1);
    lineOpacity.set(clamp01(1 - (Math.abs(drift) - DRIFT - 0.01) / 0.1));
  }, [lineD, lineOpacity, lineX, lineY, pitch, position, yaw]);
  const measureTitle = useCallback(() => {
    const R = regionRef.current?.getBoundingClientRect();
    const t = titleRef.current?.getBoundingClientRect();
    titleAt.current = R && t ? { x: t.left - R.left - 14, y: t.top - R.top + 14 } : null;
    updateConnector();
  }, [updateConnector]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const g = layoutGeo(el.clientWidth, el.clientHeight, window.innerWidth, still ? titleBar(window.innerWidth) : undefined);
      geo.current = g;
      setLayout(g);
      rev.set(rev.get() + 1);
      requestAnimationFrame(measureTitle);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measureTitle, rev, still]);

  useMotionValueEvent(position, "change", (v) => {
    const i = mod(Math.round(v), N);
    setActive((prev) => (prev === i ? prev : i));
    updateConnector();
  });
  useEffect(() => {
    const r = requestAnimationFrame(measureTitle);
    return () => cancelAnimationFrame(r);
  }, [active, measureTitle]);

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
      const moving = Math.abs(position.getVelocity()) > 0.05;
      const controls = animate(position, to, still ? (how === "tween" && !moving ? STEADY_TWEEN : STEADY_SPRING) : how === "tween" ? NAV_TWEEN : FLING_SPRING);
      anim.current = controls;
      controls.then(() => {
        if (anim.current === controls) anim.current = null;
      });
    },
    [position, reduced, still]
  );
  const move = useCallback((by: number) => goTo(target.current + by), [goTo]);
  const select = useCallback((i: number) => goTo(target.current + Math.round(wrap(i - mod(target.current, N)))), [goTo]);
  const words = (id: AppId) => kit?.copy?.[id] ?? CAPABILITIES[id];
  const say = (i: number) => `${words(APPS[mod(i, N)].id).title}, ${mod(i, N) + 1} of ${N}`;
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
  const live = useRef({ playing, hovered, focused, lite, owner, run, opened, linger: kit?.linger });
  live.current = { playing, hovered, focused, lite, owner, run, opened, linger: kit?.linger };

  // While a display is open full screen, the carousel behind it moves to match, unseen.
  useEffect(() => {
    if (!opened) return;
    setPlaying(false);
    setHovered(false);
    anim.current?.stop();
    anim.current = null;
    pending.current = null;
    const now = Math.round(position.get());
    const to = now + Math.round(wrap(ORDER.indexOf(opened) - mod(now, N)));
    target.current = to;
    if (to === position.get()) return;
    bo.set(0);
    const t = setTimeout(() => position.set(to), reduced ? 0 : 450);
    return () => { clearTimeout(t); position.set(to); };
  }, [opened, bo, position, reduced]);

  useEffect(() => {
    // Reduced motion: nothing moves by itself, so there is no loop at all.
    if (reduced) {
      setOwner(-1);
      bo.set(0);
      yaw.set(0);
      pitch.set(0);
      position.set(Math.round(position.get()));
      return;
    }
    let raf = 0;
    let last = performance.now();
    const born = last;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    if (stageRef.current) io.observe(stageRef.current);
    const auto = { on: false, base: 0, t: 0, from: 0, blendT: 0 };
    const probe = { n: 0, sum: 0, done: false };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(250, now - last);
      last = now;
      if (!onScreen) return;
      const t0 = performance.now();
      const L = live.current;
      const hidden = document.hidden;

      // Slow devices drop to lite mode. Loading is not counted.
      if (!probe.done && !hidden && fx.current === "auto" && now - born > 1000) {
        probe.sum += dt;
        probe.n += 1;
        if (probe.n >= 90) {
          probe.done = true;
          if (probe.sum / probe.n > 30) setLite(true);
        }
      }

      if (L.opened) return;
      const autoplaying = L.playing && !L.hovered && !L.focused;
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
            auto.t = still ? (bo.get() > 0.02 ? 0.3 * HOLD_MS : 0) : clamp01((auto.from - auto.base + DRIFT) / (2 * DRIFT)) * HOLD_MS;
            auto.blendT = 0;
          }
          const extra = L.lite ? 0 : L.linger?.[APPS[mod(auto.base, N)].id] ?? 0;
          auto.t += extra && auto.t > OUT_FROM && auto.t < OUT_TO ? (dt * (OUT_TO - OUT_FROM)) / (OUT_TO - OUT_FROM + extra) : dt;
          const cycle = still ? HOLD_MS + STEADY_MOVE_MS : CYCLE_MS;
          if (auto.t >= cycle) {
            auto.t -= cycle;
            auto.base += 1;
          }
          let p = auto.base + (still ? steadyCurve(auto.t) : cycleCurve(auto.t / CYCLE_MS));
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
          auto.on = false;
          if (!anim.current && !pending.current) {
            // Steady: finish the move that was under way rather than turning back.
            const done = position.get() - auto.base;
            const r = still && done > 0.1 && done < 1 ? auto.base + 1 : Math.round(position.get());
            if (Math.abs(position.get() - r) > 0.001) goTo(r);
          }
        }
      }

      // The breakout belongs to one display. It moves to another only while flat and at rest.
      const p = position.get();
      const front = mod(Math.round(p), N);
      const resting = !dragging.current && !anim.current && Math.abs(p - Math.round(p)) <= DRIFT + 0.01;
      if (bo.get() === 0) {
        const want = L.lite ? -1 : resting ? front : L.owner;
        if (want !== L.owner) setOwner(want);
        if (L.run) setRun(false);
      } else if (!L.run && bo.get() > 0.05) setRun(true);

      let boTarget = 0;
      let yawTarget = 0;
      let pitchTarget = 0;
      if (!L.lite && L.owner === front) {
        if (auto.on && ph >= 0) boTarget = breakoutEnvelope(ph);
        else boTarget = resting && !pending.current && Math.abs(p - target.current) < 0.01 ? 1 : 0;
      }
      if (L.hovered && !still) {
        yawTarget += pointer.current.x * -14;
        pitchTarget = pointer.current.y * 8;
      }
      const b = bo.get();
      let nb = b;
      // Autoplay follows its curve; the limit only matters if it takes over mid-breakout.
      if (auto.on) nb = b + Math.max(-dt / 450, Math.min(dt / 450, boTarget - b));
      else nb = b + (boTarget - b) * (1 - Math.exp(-dt / (boTarget > b ? 420 : still ? 100 : 200)));
      if (Math.abs(boTarget - nb) < 0.002) nb = boTarget;
      if (nb !== b) bo.set(nb);
      const k = 1 - Math.exp(-dt / 320);
      const ease = (v: number, to: number) => (Math.abs(to - v) < 0.01 ? to : v + (to - v) * k);
      const ny = ease(yaw.get(), yawTarget);
      const np = ease(pitch.get(), pitchTarget);
      if (ny !== yaw.get() || np !== pitch.get()) {
        yaw.set(ny);
        pitch.set(np);
        updateConnector();
      }

      if (pending.current && bo.get() < 0.04) {
        const fn = pending.current;
        pending.current = null;
        fn();
      }
      labStats.workMs += performance.now() - t0;
      labStats.frames += 1;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [bo, goTo, pitch, position, progress, reduced, still, updateConnector, yaw]);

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
        aria-label="Services, shown through featured work"
        onPointerEnter={(e) => e.pointerType === "mouse" && !benching.current && setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          pointer.current = { x: 0, y: 0 };
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
        }}
        onFocus={(e) => {
          if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
        }}
      >
        <motion.div
          ref={stageRef}
          className={`${s.stage} ${c.opt} ${still ? c.steady : ""}`}
          data-lite={lite ? "" : undefined}
          style={stageVars}
          tabIndex={0}
          aria-label="Use the left and right arrow keys to change application"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              manual(() => move(1), say(active + 1));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              manual(() => move(-1), say(active - 1));
            }
          }}
          onPointerDown={still ? (e) => { pressed.current = (e.target as HTMLElement).closest<HTMLElement>("[data-app]")?.dataset.app as AppId ?? null; } : undefined}
          onClick={steady ? (e) => {
            const id = (e.detail > 0 ? pressed.current : null) ?? ((e.target as HTMLElement).closest<HTMLElement>("[data-app]")?.dataset.app as AppId | undefined);
            pressed.current = null;
            const el = id && stageRef.current?.querySelector<HTMLElement>(`[data-app=${id}]`);
            if (id && el && !dragged.current) steady.onOpen(id, el);
          } : undefined}
          onPanStart={() => {
            if (still) return;
            anim.current?.stop();
            anim.current = null;
            pending.current = null;
            dragging.current = true;
            dragged.current = true;
            setPlaying(false);
          }}
          onPan={(_, info) => {
            if (still && !dragging.current) {
              if (Math.abs(info.offset.x) < DRAG_PX) return;
              anim.current?.stop();
              anim.current = null;
              pending.current = null;
              dragging.current = true;
              dragged.current = true;
              setPlaying(false);
            }
            const along = info.delta.x * 0.85 - info.delta.y * 0.5;
            position.set(position.get() - along / ((geo.current?.w ?? 1440) * (geo.current?.mobile ? 0.6 : 0.42)));
          }}
          onPanEnd={(_, info) => {
            if (still && !dragging.current) return;
            dragging.current = false;
            const v = info.velocity.x * 0.85 - info.velocity.y * 0.5;
            const fling = -v / ((geo.current?.w ?? 1440) * 0.9);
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
                rev={rev}
                lean={lean}
                geo={geo}
                box={layout}
                active={i === active}
                out={i === owner}
                run={i === owner && run}
                bare={bare}
                playing={playing}
                kit={kit}
                steady={steady}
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

        <div className={`${s.feature} ${c.feature}`}>
          <div key={app.id} className={`${c.copy} ${s.swap}`}>
            <h2 ref={titleRef} className={s.title}>{words(app.id).title}</h2>
            <p className={c.value}>{words(app.id).value}</p>
            <p className={c.evidence}>{kit?.copy?.[app.id]?.evidence ?? `Portfolio: ${app.name}`}</p>
          </div>
          <div className={c.actions}>
            {steady && (
              <button type="button" className={`${s.explore} ${c.look}`} onClick={() => {
                const el = stageRef.current?.querySelector<HTMLElement>(`[data-app=${app.id}]`);
                if (el) steady.onOpen(app.id, el);
              }}>
                Look inside <span aria-hidden="true">→</span>
              </button>
            )}
            {!steady && app.caseStudy && (
              <Link href={app.caseStudy} className={s.explore}>
                Explore work <span aria-hidden="true">→</span>
              </Link>
            )}
            <a href={inquiryMailto(words(app.id).title)} className={steady || app.caseStudy ? c.also : s.explore}>
              Discuss your project {!steady && !app.caseStudy && <span aria-hidden="true">→</span>}
            </a>
          </div>
          <div className={s.controls}>
            <button type="button" className={s.ctrl} aria-label="Previous application" onClick={() => manual(() => move(-1), say(active - 1))}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className={s.ticks}>
              {APPS.map((a, i) => (
                <button key={a.id} type="button" className={s.tick} aria-label={`Show ${words(a.id).title}`} aria-current={i === active ? "true" : undefined} onClick={() => manual(() => select(i), say(i))}>
                  {i === active && <motion.span className={s.tickFill} style={{ scaleX: playing ? progress : 1 }} aria-hidden="true" />}
                </button>
              ))}
            </div>
            <button type="button" className={s.ctrl} aria-label="Next application" onClick={() => manual(() => move(1), say(active + 1))}>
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
