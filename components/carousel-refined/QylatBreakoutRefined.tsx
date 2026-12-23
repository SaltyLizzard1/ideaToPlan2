import d from "@/components/exhibit3d/exhibit3d.module.css";
import s from "@/components/exhibit/exhibit.module.css";
import r from "./refined.module.css";
import Raised, { LABEL_FONT } from "./Raised";

// The site stays bright and untouched; its working parts rise from it, each
// named as in the site's own menu. The photography does not move.

const INK = "#1F2A36";
const CLAY = "#C98A6A";
const SIDE = "linear-gradient(90deg, #6E6358, #C9BEB0)";
const TOP = "linear-gradient(180deg, #D8CFC3, #FFFFFF)";
const Title = ({ x, y, size, children }: { x: number; y: number; size: number; children: string }) => (
  <text x={x} y={y} fontFamily={LABEL_FONT} fontSize={size} fontWeight="600" fill={INK}>{children}</text>
);
const Bar = ({ x, y, w, h = 8, o = 0.3, c = INK }: { x: number; y: number; w: number; h?: number; o?: number; c?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={o} />;

const CARDS = ["Calculator", "Leap Log", "My Story", "Work With Me"];

export default function QylatBreakoutRefined() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <span className={`${s.note} ${r.noteAbove}`}>Temporary illustration · recording pending</span>
      <Raised x={760} y={250} w={440} h={320} depth={46} lag={0} radius={18} face="#FFFFFF" side={SIDE} top={TOP} shadow>
        <Title x={30} y={52} size={28}>Quiz</Title>
        <Bar x={30} y={72} w={300} h={10} o={0.4} />
        {[0, 1, 2, 3].map((o) => (
          <g key={o}>
            <rect x="30" y={102 + o * 50} width="380" height="40" rx="10" fill={o === 2 ? CLAY : "none"} fillOpacity="0.16" stroke={o === 2 ? CLAY : INK} strokeOpacity={o === 2 ? 1 : 0.22} strokeWidth={o === 2 ? 2 : 1} />
            <Bar x={50} y={118 + o * 50} w={180 + ((o * 41) % 90)} o={0.45} />
            {o === 2 && <circle cx="388" cy={122 + o * 50} r="8" fill={CLAY} />}
          </g>
        ))}
      </Raised>
      {CARDS.map((name, i) => (
        <Raised key={name} x={60 + i * 300} y={600} w={280} h={170} depth={30} lag={0.18 + i * 0.1} radius={14} face="#FFFFFF" side={SIDE} top={TOP} shadow>
          {/* Name first: the notice in the corner may cross the lower part of a card. */}
          <Title x={18} y={37} size={24}>{name}</Title>
          <g transform="translate(0 56)">
            <rect width="280" height="114" fill="#3C5A74" />
            {i === 0 && [0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={92 + (k % 3) * 34} y={20 + Math.floor(k / 3) * 32} width="26" height="24" rx="5" fill="#FFFFFF" opacity={k === 5 ? 1 : 0.55} />)}
            {i === 1 && [0, 1, 2].map((k) => <Bar key={k} x={60} y={26 + k * 18} w={160 - k * 28} c="#FFFFFF" o={0.75} />)}
            {i === 2 && <><circle cx="140" cy="40" r="16" fill="#FFFFFF" opacity="0.8" /><path d="M108 88 a32 26 0 0 1 64 0 Z" fill="#FFFFFF" opacity="0.8" /></>}
            {i === 3 && <><rect x="98" y="26" width="84" height="48" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.85" /><path d="M100 30 l40 28 l40 -28" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.85" /></>}
          </g>
        </Raised>
      ))}
    </div>
  );
}
