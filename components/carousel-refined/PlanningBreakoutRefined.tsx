import d from "@/components/exhibit3d/exhibit3d.module.css";
import r from "./refined.module.css";
import Raised, { LABEL_FONT } from "./Raised";

// Four finished pages rise in reading order as the plan comes together.
// Section names are the ones the paid plans use (lib/planContents.ts). The
// lines are placeholders: no plan text is shown.

const INK = "#16243A";
const PAGES = [
  { title: "Executive Summary", lines: [392, 360, 300], chart: false },
  { title: "Market & Competition", lines: [392, 344, 372], chart: false },
  { title: "Revenue & Financial Assumptions", lines: [214, 190, 160], chart: true },
  { title: "Action Plan", lines: [340, 380, 270], chart: false, steps: true },
];

export default function PlanningBreakoutRefined() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <span className={r.sheet} style={{ left: "59.4%", top: "15.6%", width: "35.9%", height: "77.2%" }} />
      {PAGES.map((p, i) => (
        <Raised key={p.title} x={770} y={134 + i * 152} w={440} h={140} depth={48 - i * 6} lag={i * 0.32} gain={2} radius={7} face="#E9EDF3" side="linear-gradient(90deg, #5B6880, #A9B4C6)" top="linear-gradient(180deg, #C3CCDA, #F7F9FC)" shadow>
          <rect width="440" height="4" fill={i === 3 ? "#C3A76A" : "#2F8FFF"} />
          <text x="24" y="40" fontFamily={LABEL_FONT} fontSize="21" fontWeight="600" fill={INK}>{p.title}</text>
          {p.lines.map((w, k) => (
            <g key={k}>
              {p.steps && <circle cx="29" cy={66 + k * 24} r="4.5" fill="#C3A76A" />}
              <rect x={p.steps ? 44 : 24} y={62 + k * 24} width={p.steps ? w - 20 : w} height="8" rx="4" fill={INK} opacity="0.26" />
            </g>
          ))}
          {p.chart && [26, 38, 34, 52, 60].map((h, k) => <rect key={k} x={272 + k * 29} y={118 - h} width="18" height={h} rx="2" fill={k === 4 ? "#C3A76A" : "#2F8FFF"} opacity={k === 4 ? 1 : 0.85} />)}
        </Raised>
      ))}
    </div>
  );
}
