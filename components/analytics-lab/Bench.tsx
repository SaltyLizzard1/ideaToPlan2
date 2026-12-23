"use client";

import { useEffect, useState } from "react";
import l from "./lab.module.css";
import { gpuName } from "./gpuName";
import { CYCLE_MS, labStats } from "./timeline";

// Records what a web page can measure about itself. GPU use and total process
// memory are not visible to a page: those come from Task Manager (test steps).

/** Frame figures for one part of the animation. */
export type Part = { fps: number; p95: number; p99: number; missed: number };
export type Result = {
  /** Display in front, breakout playing. */
  hold?: Part | null;
  /** Displays travelling. */
  move?: Part | null;
  id: string; at: string; seconds: number; fps: number; p50: number; p95: number; p99: number; worst: number; over50: number; missed: number;
  readyMs: number; fcpMs: number; lcpMs: number; jsKB: number; totalKB: number; mainMs: number | null; loafMs: number | null; heapMB: number | null; textureMB: number | null; gpuMs: number | null; elements: number;
  note: string; viewport: string; hz: number; gpu: string; ua: string;
};
const KEY = "lab-bench-v1";
export const readResults = (): Result[] => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
export const saveResults = (r: Result[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(r)); } catch { /* private mode: results show on screen only */ } };

/** Addresses for each test id. */
export const PATHS: Record<string, string> = {
  css: "css?", "css-optimized": "css-optimized?", webgl: "webgl?", carousel: "carousel?fx=full&", "carousel-optimized": "carousel-optimized?fx=full&", "carousel-lite": "carousel-optimized?fx=lite&",
  "carousel-motion-a": "carousel-motion/a?fx=full&", "carousel-motion-b": "carousel-motion/b?fx=full&", "carousel-motion-live": "carousel-motion/live?fx=full&",
  "carousel-refined": "carousel-refined?fx=full&", "carousel-refined-lite": "carousel-refined?fx=lite&",
};
export const testUrl = (id: string, hz: number, cycles: number | string, gl: string | null, rest: string[]) =>
  `/prototype/analytics-lab/${PATHS[id]}bench&hz=${hz}&cycles=${cycles}${gl ? `&gl=${gl}` : ""}&next=${rest.join(",")}`;
/** One visit to each of the five displays. */
const CAROUSEL_MS = 51000;

export default function Bench({ id }: { id: string }) {
  const [text, setText] = useState("Starting…");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cycles = Number(q.get("cycles")) || 2;
    const isCarousel = id.startsWith("carousel");
    // Two cycles of a single display, or every display of the carousel once.
    const length = isCarousel ? (CAROUSEL_MS / 2) * cycles : CYCLE_MS * cycles;
    const hz = Number(q.get("hz")) || 60;
    // A phone's screen timeout would stop the run, so ask to keep the screen on.
    let lock: { release: () => Promise<void> } | null = null;
    let lockNote = "";
    const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
    if (wl) wl.request("screen").then((v) => { lock = v; }).catch((e) => { lockNote = `screen lock refused (${e?.name ?? "unknown"})`; });
    else lockNote = "screen lock not supported";
    let raf = 0, hidden = false, loaf = 0, lcp = 0;
    const seen = PerformanceObserver.supportedEntryTypes ?? [];
    const obs: PerformanceObserver[] = [];
    const watch = (type: string, fn: (e: PerformanceEntry) => void) => {
      if (!seen.includes(type)) return;
      const o = new PerformanceObserver((list) => list.getEntries().forEach(fn));
      o.observe({ type, buffered: true });
      obs.push(o);
    };
    let from = Infinity;
    watch("largest-contentful-paint", (e) => { lcp = e.startTime; });
    watch("long-animation-frame", (e) => { if (e.startTime >= from) loaf += e.duration; });
    const vis = () => { if (document.hidden) hidden = true; };
    document.addEventListener("visibilitychange", vis);

    const begin = setTimeout(() => {
      labStats.workMs = 0; labStats.frames = 0; labStats.gpuMs = [];
      const gaps: number[] = [];
      const holds: number[] = [];
      const moves: number[] = [];
      // The progress line is full exactly while displays travel, in every version.
      const travelling = () => { const t = document.querySelector<HTMLElement>('[class*="tickFill"]')?.style.transform; return t === "none" || t === "scaleX(1)"; };
      let start = 0, last = 0, shown = 0;
      const tick = (now: number) => {
        if (!start) start = from = last = now;
        else { const g = now - last; gaps.push(g); (travelling() ? moves : holds).push(g); last = now; }
        const left = Math.ceil((length - (now - start)) / 1000);
        if (left !== shown) { shown = left; setText(`Measuring, ${left} s left. Please don't touch the page.`); }
        if (now - start < length) { raf = requestAnimationFrame(tick); return; }
        const s = [...gaps].sort((a, b) => a - b);
        const at = (f: number) => +(s[Math.min(s.length - 1, Math.floor(s.length * f))] ?? 0).toFixed(1);
        const secs = (last - start) / 1000;
        const part = (list: number[]): Part | null => {
          if (list.length < 5) return null;
          const o = [...list].sort((a, b) => a - b);
          const total = o.reduce((a, b) => a + b, 0) / 1000;
          const pick = (f: number) => +o[Math.min(o.length - 1, Math.floor(o.length * f))].toFixed(1);
          return { fps: +(o.length / total).toFixed(1), p95: pick(0.95), p99: pick(0.99), missed: +Math.max(0, 100 * (1 - o.length / (total * hz))).toFixed(1) };
        };
        const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const kb = (r: PerformanceResourceTiming[]) => Math.round(r.reduce((n, e) => n + e.encodedBodySize, 0) / 1024);
        const own = res.filter((r) => r.name.startsWith(location.origin));
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        const g = labStats.gpuMs;
        const isLab = id !== "carousel";
        const paused = isCarousel && !document.querySelector('[aria-label="Pause automatic rotation"]');
        const result: Result = {
          hold: part(holds), move: part(moves), id, at: new Date().toISOString(), seconds: +secs.toFixed(1), fps: +(gaps.length / secs).toFixed(1), p50: at(0.5), p95: at(0.95), p99: at(0.99), worst: +(s.at(-1) ?? 0).toFixed(0),
          over50: gaps.filter((v) => v > 50).length, missed: +Math.max(0, 100 * (1 - gaps.length / (secs * hz))).toFixed(1),
          readyMs: Math.round(performance.getEntriesByName("lab-ready")[0]?.startTime ?? 0), fcpMs: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0), lcpMs: Math.round(lcp),
          jsKB: kb(own.filter((r) => r.name.includes(".js"))), totalKB: kb(own),
          mainMs: isLab && labStats.frames ? +(labStats.workMs / labStats.frames).toFixed(2) : null, loafMs: seen.includes("long-animation-frame") ? Math.round(loaf / secs) : null,
          heapMB: mem ? Math.round(mem.usedJSHeapSize / 1048576) : null, textureMB: labStats.textureMB ? Math.round(labStats.textureMB) : null,
          gpuMs: g.length ? +(g.slice().sort((a, b) => a - b)[g.length >> 1]).toFixed(2) : null, elements: document.querySelectorAll("*").length,
          note: [hidden ? "INVALID: tab was hidden" : "", paused ? "INVALID: rotation was paused" : "", lockNote, labStats.fallback].filter(Boolean).join("; "), viewport: `${innerWidth}x${innerHeight} @${devicePixelRatio}`, hz, gpu: gpuName(), ua: navigator.userAgent,
        };
        saveResults([...readResults(), result]);
        (window as unknown as { __labResult: Result }).__labResult = result;
        const queue = (q.get("next") ?? "").split(",").filter(Boolean);
        if (q.get("next") !== null) {
          const [n, ...rest] = queue;
location.href = n ? testUrl(n, hz, cycles, q.get("gl"), rest) : "/prototype/analytics-lab?done";
        } else setText(`Done: ${result.fps} fps, ${result.p95} ms p95. Open the benchmark page for the table.`);
      };
      raf = requestAnimationFrame(tick);
    }, 1500);
    return () => { lock?.release().catch(() => {}); clearTimeout(begin); cancelAnimationFrame(raf); obs.forEach((o) => o.disconnect()); document.removeEventListener("visibilitychange", vis); };
  }, [id]);
  return (
    <>
      {/* Keeps a resting mouse pointer from pausing the animation being measured. */}
      <div className={l.shield} aria-hidden="true" />
      <div className={l.review} role="status">{text}</div>
    </>
  );
}
