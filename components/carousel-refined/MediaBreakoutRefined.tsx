import d from "@/components/exhibit3d/exhibit3d.module.css";
import Raised, { LABEL_FONT } from "./Raised";

// Five numbered clips rise in the footage bin, then the same five numbers rise
// in order on the timeline: selected footage becoming an assembled video.

const VIOLET = ["#6C5CF0", "#4B3FC0"];
const BLUE = ["#2E7BFF", "#2459C4"];
const TIMELINE: [number, number][] = [[120, 220], [346, 180], [532, 260], [798, 200], [1004, 240]];

const Name = ({ n, x, y, size }: { n: number; x: number; y: number; size: number }) => (
  <text x={x} y={y} fontFamily={LABEL_FONT} fontSize={size} fontWeight="600" fill="#FFFFFF">{`Clip ${n}`}</text>
);

export default function MediaBreakoutRefined() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {TIMELINE.map((_, i) => {
        const [a, b] = i % 2 ? BLUE : VIOLET;
        return (
          <Raised key={i} x={44 + (i % 2) * 136} y={74 + Math.floor(i / 2) * 128} w={124} h={80} depth={34} lag={i * 0.09} gain={2.2} radius={8} face={`linear-gradient(135deg, ${a}, ${b})`} side={`linear-gradient(90deg, #171A45, ${b})`} top={`linear-gradient(180deg, ${b}, #B9C6FF)`} shadow>
            {/* A frame of the same scene as the preview, a little further along in each clip. */}
            <rect width="124" height="54" fill="#E8B26A" opacity="0.92" />
            <circle cx={24 + i * 18} cy={18 + (i % 3) * 4} r="8" fill="#FFE3A8" />
            <path d={`M0 ${42 - i * 2} L${28 + i * 4} 26 L${58 + i * 3} 40 L92 ${22 + i * 2} L124 38 V54 H0 Z`} fill="#2B3550" />
            <Name n={i + 1} x={10} y={73} size={15} />
          </Raised>
        );
      })}
      {TIMELINE.map(([x, w], i) => {
        const [a, b] = i % 2 ? BLUE : VIOLET;
        return (
          <Raised key={x} x={x} y={552} w={w} h={44} depth={28} lag={0.85 + i * 0.085} gain={2.2} radius={6} face={`linear-gradient(90deg, ${a}, ${b})`} side={`linear-gradient(90deg, #171A45, ${b})`} top={`linear-gradient(180deg, ${b}, #B9C6FF)`} shadow>
            <Name n={i + 1} x={14} y={29} size={18} />
          </Raised>
        );
      })}
    </div>
  );
}
