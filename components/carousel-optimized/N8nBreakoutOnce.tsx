import type { CSSProperties } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import c from "./carousel.module.css";

// The approved n8n breakout with two corrections: every raised node carries its
// own icon and label (the raised face used to cover them), and each connection
// pulses once in execution order instead of looping.
// Positions match N8nScreen (1280 x 800).

type V = CSSProperties & Record<`--${string}`, string | number>;
const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const NW = 170;
const NH = 74;
const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";

const NODES = [
  { id: "hook", label: "Webhook", sub: "Order received", x: 70, y: 330, c: "#8B7CFF", lag: 0 },
  { id: "pay", label: "Verify payment", sub: "Stripe", x: 290, y: 330, c: "#2F6BFF", lag: 0.12 },
  { id: "research", label: "Research", sub: "Web search", x: 510, y: 200, c: "#3CC8F5", lag: 0.24 },
  { id: "draft", label: "Draft plan", sub: "Claude API", x: 510, y: 460, c: "#D4AF58", lag: 0.28 },
  { id: "review", label: "Review", sub: "Checks", x: 730, y: 330, c: "#5FBF8F", lag: 0.36 },
  { id: "pdf", label: "Render PDF", sub: "Document", x: 950, y: 230, c: "#6FE3F5", lag: 0.44 },
  { id: "mail", label: "Send email", sub: "Gmail", x: 950, y: 430, c: "#D4AF58", lag: 0.5 },
];
/** [from, to, seconds after the nodes start to rise] */
const EDGES: [string, string, number][] = [
  ["hook", "pay", 0.1], ["pay", "research", 0.75], ["pay", "draft", 0.75], ["research", "review", 1.4], ["draft", "review", 1.4], ["review", "pdf", 2.05], ["review", "mail", 2.05],
];
const at = (id: string) => NODES.find((n) => n.id === id)!;

export default function N8nBreakoutOnce({ run }: { run: boolean }) {
  return (
    <div className={d.breakout} aria-hidden="true">
      <div className={d.boShadow} style={{ left: "0%", top: "8%", width: "100%", height: "68%" }} />
      <svg viewBox="0 0 1280 800" className={c.pulses} data-run={run}>
        {EDGES.map(([a, b, t]) => {
          const x1 = at(a).x + NW, y1 = at(a).y + NH / 2, x2 = at(b).x, y2 = at(b).y + NH / 2, mx = (x1 + x2) / 2;
          return <path key={a + b} className={c.pulse} style={{ "--at": t } as V} pathLength={1} d={`M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`} fill="none" stroke="#9BF0C6" strokeWidth="4" strokeLinecap="round" />;
        })}
      </svg>
      {NODES.map((n) => {
        const radius = "calc(var(--u) * 12px)";
        return (
          <div key={n.id} className={d.col} style={{ left: X(n.x), top: Y(n.y), width: X(NW), height: Y(NH), "--dz": "calc(var(--u) * 35px)", "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${n.lag}), 1)` } as V}>
            <span className={d.colBase} style={{ background: "#0E1D35", borderRadius: radius, border: `2px solid ${n.c}` }} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${n.c}44, ${n.c}88)` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${n.c}55, ${n.c}aa)` }} />
            <span className={d.colCap} style={{ background: "#0E1D35", borderRadius: radius, border: `2px solid ${n.c}`, boxShadow: `0 0 12px 2px ${n.c}66` }}>
              <svg className={c.nodeFace} viewBox={`0 0 ${NW} ${NH}`}>
                <rect x="14" y="18" width="38" height="38" rx="9" fill={n.c} opacity="0.2" />
                <rect x="25" y="29" width="16" height="16" rx="4" fill={n.c} />
                <text x="64" y="34" fontFamily={FONT} fontSize="14" fontWeight="600" fill="#F4F5F7" fillOpacity="0.95">{n.label}</text>
                <text x="64" y="53" fontFamily={FONT} fontSize="11.5" fontWeight="500" fill="#F4F5F7" fillOpacity="0.65">{n.sub}</text>
              </svg>
            </span>
          </div>
        );
      })}
      <div className={d.boLabel} style={{ transform: "translateZ(1px)" }}><span>Temporary illustration</span></div>
    </div>
  );
}
