import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { depth } from "@/components/automation/engine";
import { box, IDEA, SKILLS, VALUE, WHY } from "@/components/idea/model";
import { T } from "@/components/runway/Runway";

// One still, for approval before anything moves: a profile on the left, the
// real match on the right, and a line from each skill to what it makes
// possible. The preference is an example and says so. Other matches from the
// same result were not available, so none are shown and none are invented.

const INK = "#2D1A00", LABEL = "#7A5B10", GOLD = "#E8C84A", EDGE = "#A67E1C", LINE = "#C4BCA8";
const PANEL = { x: 40, y: 92, w: 430, h: 584 };
const CHIPS = [{ x: 60, y: 396, w: 376, h: 84 }, { x: 60, y: 534, w: 376, h: 84 }];
const CARD = { x: 530, y: 104, w: 664, h: 226 };
const up = (n: number) => [n, n * 0.79] as const;

function Raised({ b, by, fill, children }: { b: typeof CARD; by: number; fill: string; children: React.ReactNode }) {
  const [dx, dy] = up(by);
  return (
    <>
      <path d={depth(b.x, b.y, b.w, b.h, dx, dy)} fill={EDGE} />
      <g transform={`translate(${dx} ${dy})`}><path d={box(b.x, b.y, b.w, b.h)} fill={fill} />{children}</g>
    </>
  );
}

function Page() {
  return (
    <>
      <rect width="1280" height="800" fill="#D6DECC" />
      <rect width="1280" height="64" fill="#91A882" />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      <T x={1190} y={42} size={24} w={600} anchor="end">Discover Your Idea</T>
      <path d={box(PANEL.x, PANEL.y, PANEL.w, PANEL.h)} fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <T x={64} y={144} size={38} w={600}>Profile</T>
      <T x={64} y={194} size={27} c={LABEL} w={600}>Example preference</T>
      <path d={box(60, 212, 390, 106)} fill="#fff" stroke="#8C906B" strokeWidth="2.5" />
      {VALUE.split(/ (?=independence)/).map((line, i) => <T key={line} x={82} y={256 + i * 42} size={33}>{line}</T>)}
      <T x={64} y={376} size={27} c={LABEL} w={600}>Skills</T>
    </>
  );
}

function Front() {
  return (
    <>
      <path d={box(CARD.x + 46, CARD.y + 44, CARD.w, CARD.h)} fill="#26301D" opacity="0.2" />
      <Raised b={CARD} by={30} fill="#FFFDF4">
        <rect x={CARD.x + 8} y={CARD.y} width={CARD.w - 16} height="8" fill={GOLD} />
        <T x={CARD.x + 34} y={CARD.y + 52} size={27} w={600} c={LABEL}>{IDEA.kind}</T>
        {IDEA.title.map((line, i) => <T key={line} x={CARD.x + 32} y={CARD.y + 116 + i * 64} size={54} w={600}>{line}</T>)}
      </Raised>
      {CHIPS.map((c, i) => {
        const y = c.y + c.h / 2 + 8;
        return (
          <g key={SKILLS[i]}>
            <path d={`M${c.x + c.w + 10} ${y}H530`} stroke={EDGE} strokeWidth="5" />
            <circle cx="534" cy={y} r="9" fill={EDGE} />
            <Raised b={c} by={11} fill={GOLD}><T x={c.x + c.w / 2} y={c.y + 53} size={33} w={600} anchor="middle">{SKILLS[i]}</T></Raised>
            <T x={562} y={y + 14} size={41} w={500} c={INK}>{WHY[i]}</T>
          </g>
        );
      })}
    </>
  );
}

export function UnfoldScreen() {
  return <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel: a profile with two skills beside the business idea they lead to, AI Workflow Consultant for Small Businesses"><Page /><Front /></svg>;
}
export function UnfoldBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Page /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Front /></svg>
    </div>
  );
}
