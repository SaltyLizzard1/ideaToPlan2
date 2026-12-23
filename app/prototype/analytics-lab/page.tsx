import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import s from "@/components/exhibit/exhibit.module.css";
import l from "@/components/analytics-lab/lab.module.css";
import BenchHome from "@/components/analytics-lab/BenchHome";

// Isolated renderer comparison for the QYLAT Analytics display. Never indexed.
// To remove it: delete app/prototype/analytics-lab, components/analytics-lab and the "three" packages.
export const metadata: Metadata = { title: "Renderer comparison | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function LabHome() {
  return (
    <main className={s.page} style={{ minHeight: "100vh" }}>
      <div className={l.panel}>
        <h1>Homepage carousel: performance lab</h1>
        <h2>Analytics motion studies</h2>
        <ul>
          <li><a href="/prototype/analytics-lab/analytics-motion/live">Live analytics</a>: for review (<a href="/prototype/analytics-lab/carousel-refined">in the refined hero</a>)</li>
          <li><a href="/prototype/analytics-lab/analytics-motion/a">A, controlled live analytics</a> (<a href="/prototype/analytics-lab/carousel-motion/a">in the carousel</a>)</li>
          <li><a href="/prototype/analytics-lab/analytics-motion/b">B, cinematic data visualization</a>, chosen (<a href="/prototype/analytics-lab/carousel-motion/b">in the carousel</a>)</li>
        </ul>
        <h2>Five displays</h2>
        <ul>
          <li><a href="/prototype/analytics-lab/carousel-refined">Refined hero</a>: for review (<a href="/prototype/analytics-lab/carousel-refined?logo=replay">replay the logo entrance</a>)</li>
          <li><a href="/prototype/analytics-lab/carousel-optimized">Optimized carousel</a>: the performance baseline</li>
          <li><a href="/prototype/exhibit-3d">Approved carousel</a>: unchanged, the baseline</li>
          <li><a href="/prototype/analytics-lab/carousel-optimized?fx=lite">Lite mode</a>: what slow devices receive</li>
        </ul>
        <h2>One display (QYLAT Analytics)</h2>
        <ul>
          <li><a href="/prototype/analytics-lab/css">Current CSS</a>: the approved display, unchanged</li>
          <li><a href="/prototype/analytics-lab/css-optimized">Optimized CSS</a>: same technique, avoidable work removed</li>
          <li><a href="/prototype/analytics-lab/webgl">WebGL</a>: Three.js, loaded after the page is readable</li>
        </ul>
        <h2>Benchmark</h2>
        <p>Plug in the device, close other tabs, and leave the page alone while it runs. It opens each version in turn and comes back here with a table. All screens use synthetic data.</p>
        <BenchHome />
      </div>
    </main>
  );
}
