"use client";

import { useEffect, useState } from "react";
import l from "./lab.module.css";
import { readResults, saveResults, testUrl, type Result } from "./Bench";

const NAMES: Record<string, string> = { css: "Current CSS", "css-optimized": "Optimized CSS", webgl: "WebGL", carousel: "Carousel, current", "carousel-optimized": "Carousel, optimized", "carousel-lite": "Carousel, lite", "carousel-motion-a": "Motion A", "carousel-motion-b": "Motion B", "carousel-motion-live": "Live", "carousel-refined": "Refined", "carousel-refined-lite": "Refined, lite" };
const ROWS: [string, (r: Result) => string | number | null][] = [
  ["Frames per second", (r) => r.fps], ["Missed refreshes, %", (r) => r.missed], ["Frame gap, median ms", (r) => r.p50], ["Frame gap, 95th percentile ms", (r) => r.p95], ["Frame gap, 99th percentile ms", (r) => r.p99],
  ["Longest frame, ms", (r) => r.worst], ["Frames over 50 ms", (r) => r.over50], 
  ["Resting: frames per second", (r) => r.hold?.fps ?? null], ["Resting: 95th percentile ms", (r) => r.hold?.p95 ?? null], ["Resting: 99th percentile ms", (r) => r.hold?.p99 ?? null], ["Resting: missed refreshes, %", (r) => r.hold?.missed ?? null],
  ["Moving: frames per second", (r) => r.move?.fps ?? null], ["Moving: 95th percentile ms", (r) => r.move?.p95 ?? null], ["Moving: 99th percentile ms", (r) => r.move?.p99 ?? null], ["Moving: missed refreshes, %", (r) => r.move?.missed ?? null],
  ["First paint, ms", (r) => r.fcpMs], ["Largest paint, ms", (r) => r.lcpMs], ["Animation ready, ms", (r) => r.readyMs],
  ["JavaScript, KB compressed", (r) => r.jsKB], ["Animation script per frame, ms", (r) => r.mainMs], ["Time in long frames, ms per s", (r) => r.loafMs], ["GPU time per frame, ms (WebGL only)", (r) => r.gpuMs],
  ["JavaScript memory, MB", (r) => r.heapMB], ["Texture memory, MB (estimate)", (r) => r.textureMB], ["Page elements", (r) => r.elements], ["Notes", (r) => r.note],
];
/** Rotates the order between rounds, so heat and caching do not always favour the same renderer. */
const MOTION = [["carousel-optimized", "carousel-motion-a", "carousel-motion-b"], ["carousel-motion-b", "carousel-motion-a", "carousel-optimized"], ["carousel-motion-a", "carousel-optimized", "carousel-motion-b"]];
const REFINED = [["carousel-optimized", "carousel-refined", "carousel-refined-lite"], ["carousel-refined-lite", "carousel-refined", "carousel-optimized"], ["carousel-refined", "carousel-optimized", "carousel-refined-lite"]];
const CAROUSELS = [["carousel", "carousel-optimized", "carousel-lite"], ["carousel-lite", "carousel-optimized", "carousel"], ["carousel-optimized", "carousel", "carousel-lite"]];
const ORDERS = [["css", "css-optimized", "webgl", "carousel"], ["webgl", "carousel", "css-optimized", "css"], ["css-optimized", "css", "carousel", "webgl"]];

export default function BenchHome() {
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState("");
  useEffect(() => setResults(readResults()), []);
  const start = (orders: string[][]) => {
    setBusy("Measuring this screen's refresh rate…");
    const g: number[] = [];
    let last = 0;
    const f = (n: number) => {
      if (last) g.push(n - last);
      last = n;
      if (g.length < 90) return requestAnimationFrame(f);
      g.sort((a, b) => a - b);
      const raw = 1000 / g[g.length >> 1];
      const hz = [60, 75, 90, 120, 144, 165, 240].reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
      const round = Math.floor(readResults().length / orders[0].length) % orders.length;
      const [first, ...rest] = orders[round];
      const gl = new URLSearchParams(location.search).get("gl");
      const cycles = new URLSearchParams(location.search).get("cycles") ?? 2;
      location.href = testUrl(first, hz, cycles, gl, rest);
    };
    requestAnimationFrame(f);
  };
  const copy = async () => {
    const t = JSON.stringify(results);
    try { await navigator.clipboard.writeText(t); setCopied("Copied. Paste it into the chat."); } catch { setCopied("Copying is blocked here. Take a screenshot of the table instead."); }
  };
  return (
    <>
      <button type="button" className={l.run} onClick={() => start(MOTION)} disabled={!!busy}>Test Analytics motion A and B (about 3 minutes)</button>
      <button type="button" className={l.run} onClick={() => start(REFINED)} disabled={!!busy}>Test the refined version (about 3 minutes)</button>
      <button type="button" className={l.run} onClick={() => start(CAROUSELS)} disabled={!!busy}>Repeat the approved and optimized test (about 3 minutes)</button>
      <button type="button" className={l.run} onClick={() => start(ORDERS)} disabled={!!busy}>Repeat the earlier four (about 2.5 minutes)</button>
      {results.length > 0 && <button type="button" className={l.run} onClick={copy}>Copy results</button>}
      {results.length > 0 && <button type="button" className={l.run} onClick={() => { saveResults([]); setResults([]); }}>Clear</button>}
      <p role="status" className={l.small}>{busy || copied}</p>
      {results.length > 0 && (
        <>
          <div className={l.scroll} tabIndex={0} role="region" aria-label="Results table">
            <table>
              <thead><tr><th scope="col">Measured</th>{results.map((r, i) => <th scope="col" key={i}>{NAMES[r.id]}</th>)}</tr></thead>
              <tbody>{ROWS.map(([n, f]) => <tr key={n}><th scope="row">{n}</th>{results.map((r, i) => <td key={i}>{f(r) ?? "n/a"}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className={l.small}>{results.at(-1)!.viewport} · {results.at(-1)!.hz} Hz screen · {results.at(-1)!.gpu}</p>
        </>
      )}
    </>
  );
}
