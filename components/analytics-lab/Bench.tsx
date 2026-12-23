"use client";

import { useEffect, useState } from "react";
import l from "./lab.module.css";
import { gpuName } from "./gpuName";
import { CYCLE_MS, labStats } from "./timeline";

// Records what a web page can measure about itself. GPU use and total process
// memory are not visible to a page: those come from Task Manager (test steps).

export type Result = {
  id: string; at: string; seconds: number; fps: number; p50: number; p95: number; p99: number; worst: number; over50: number; missed: number;
  readyMs: number; fcpMs: number; lcpMs: number; jsKB: number; totalKB: number; mainMs: number | null; loafMs: number | null; heapMB: number | null; textureMB: number | null; gpuMs: number | null; elements: number;
  note: string; viewport: string; hz: number; gpu: string; ua: string;
};
const KEY = "lab-bench-v1";
export const readResults = (): Result[] => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
export const saveResults = (r: Result[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(r)); } catch { /* private mode: results show on screen only */ } };

export default function Bench({ id }: { id: string }) {
  const [text, setText] = useState("Starting…");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cycles = Number(q.get("cycles")) || 2;
    const length = CYCLE_MS * cycles;
    const hz = Number(q.get("hz")) || 60;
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
      let start = 0, last = 0, shown = 0;
      const tick = (now: number) => {
        if (!start) start = from = last = now;
        else { gaps.push(now - last); last = now; }
        const left = Math.ceil((length - (now - start)) / 1000);
        if (left !== shown) { shown = left; setText(`Measuring, ${left} s left. Please don't touch the page.`); }
        if (now - start < length) { raf = requestAnimationFrame(tick); return; }
        const s = [...gaps].sort((a, b) => a - b);
        const at = (f: number) => +(s[Math.min(s.length - 1, Math.floor(s.length * f))] ?? 0).toFixed(1);
        const secs = (last - start) / 1000;
        const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const kb = (r: PerformanceResourceTiming[]) => Math.round(r.reduce((n, e) => n + e.encodedBodySize, 0) / 1024);
        const own = res.filter((r) => r.name.startsWith(location.origin));
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        const g = labStats.gpuMs;
        const isLab = id !== "carousel";
        const result: Result = {
          id, at: new Date().toISOString(), seconds: +secs.toFixed(1), fps: +(gaps.length / secs).toFixed(1), p50: at(0.5), p95: at(0.95), p99: at(0.99), worst: +(s.at(-1) ?? 0).toFixed(0),
          over50: gaps.filter((v) => v > 50).length, missed: +Math.max(0, 100 * (1 - gaps.length / (secs * hz))).toFixed(1),
          readyMs: Math.round(performance.getEntriesByName("lab-ready")[0]?.startTime ?? 0), fcpMs: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0), lcpMs: Math.round(lcp),
          jsKB: kb(own.filter((r) => r.name.includes(".js"))), totalKB: kb(own),
          mainMs: isLab && labStats.frames ? +(labStats.workMs / labStats.frames).toFixed(2) : null, loafMs: seen.includes("long-animation-frame") ? Math.round(loaf / secs) : null,
          heapMB: mem ? Math.round(mem.usedJSHeapSize / 1048576) : null, textureMB: labStats.textureMB ? Math.round(labStats.textureMB) : null,
          gpuMs: g.length ? +(g.slice().sort((a, b) => a - b)[g.length >> 1]).toFixed(2) : null, elements: document.querySelectorAll("*").length,
          note: [hidden ? "INVALID: tab was hidden" : "", labStats.fallback].filter(Boolean).join("; "), viewport: `${innerWidth}x${innerHeight} @${devicePixelRatio}`, hz, gpu: gpuName(), ua: navigator.userAgent,
        };
        saveResults([...readResults(), result]);
        (window as unknown as { __labResult: Result }).__labResult = result;
        const queue = (q.get("next") ?? "").split(",").filter(Boolean);
        if (q.get("next") !== null) {
          const [n, ...rest] = queue;
          location.href = n ? `/prototype/analytics-lab/${n}?bench&fx=full&hz=${hz}&cycles=${cycles}${q.get("gl") ? `&gl=${q.get("gl")}` : ""}&next=${rest.join(",")}` : "/prototype/analytics-lab?done";
        } else setText(`Done: ${result.fps} fps, ${result.p95} ms p95. Open the benchmark page for the table.`);
      };
      raf = requestAnimationFrame(tick);
    }, 1500);
    return () => { clearTimeout(begin); cancelAnimationFrame(raf); obs.forEach((o) => o.disconnect()); document.removeEventListener("visibilitychange", vis); };
  }, [id]);
  return <div className={l.review} role="status">{text}</div>;
}
