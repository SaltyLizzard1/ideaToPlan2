import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { depth } from "@/components/automation/engine";
import { box, IDEA, SKILLS, VALUE, WHY } from "@/components/idea/model";
import { runway } from "@/components/runway/model";
import { T } from "@/components/runway/Runway";

// One still, for approval before anything moves. Skills lead to ideas, one idea
// comes forward, and income from it carries the runway further.
// The three titles are real matches from one of Liz's own results, read with
// her permission on 26 December 2026. The income is an example that a visitor
// would type into the calculator, which has this field and starts it in month
// 4 by default; it is not taken from the assessment.

const OTHERS = [{ title: "AI Tools Educator", kind: "Business" }, { title: "Customer Success Manager (Remote)", kind: "Remote Job" }];
const INCOME = 1000, FROM = 4;
const plan = runway({ entertainment: 100, dining: 100 });
/** The calculator's own loop, with its income line. */
const extended = (() => {
  let left = plan.net;
  for (let m = 1; m <= 60; m++) { left -= plan.monthly; if (m >= FROM) left += INCOME; if (left <= 0) return m; }
  return 60;
})();

const INK = "#2D1A00", SOFT = "#5A4C39", LABEL = "#7A5B10", GOLD = "#E8C84A", EDGE = "#A67E1C", LINE = "#C4BCA8", LEAF = "#3F5C31";
const CHIPS = [{ x: 54, y: 142, w: 328, h: 62 }, { x: 54, y: 222, w: 328, h: 62 }];
const CARD = { x: 458, y: 212, w: 706, h: 222 };
const BACK = [{ x: 492, y: 112, w: 690, h: 150, turn: -1.8 }, { x: 474, y: 162, w: 700, h: 150, turn: -0.9 }];
const CELL = { w: 51, h: 60 };

function Raised({ b, by, fill, side = EDGE, children }: { b: typeof CARD; by: number; fill: string; side?: string; children?: React.ReactNode }) {
  const dx = by, dy = by * 0.79;
  return <><path d={depth(b.x, b.y, b.w, b.h, dx, dy)} fill={side} /><g transform={`translate(${dx} ${dy})`}><path d={box(b.x, b.y, b.w, b.h)} fill={fill} />{children}</g></>;
}

function Page() {
  return (
    <>
      <rect width="1280" height="800" fill="#D6DECC" />
      <rect width="1280" height="64" fill="#91A882" />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      <path d={box(36, 86, 380, 352)} fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <T x={54} y={126} size={27} c={LABEL} w={600}>Skills</T>
      <T x={54} y={330} size={25} c={LABEL} w={600}>Example preference</T>
      <path d={box(54, 344, 344, 80)} fill="#fff" stroke="#8C906B" strokeWidth="2" />
      {VALUE.split(/ (?=independence)/).map((line, i) => <T key={line} x={72} y={376 + i * 33} size={28}>{line}</T>)}
    </>
  );
}

function Front() {
  return (
    <>
      {BACK.map((b, i) => (
        <g key={OTHERS[i].title} transform={`rotate(${b.turn} ${b.x} ${b.y + b.h})`}>
          <path d={box(b.x + 5, b.y + 5, b.w, b.h)} fill="#26301D" opacity="0.14" />
          <path d={box(b.x, b.y, b.w, b.h)} fill="#FFFDF4" stroke={LINE} strokeWidth="1.5" />
          <T x={b.x + 24} y={b.y + 38} size={28} w={600} c={SOFT}>{OTHERS[i].title}</T>
          <T x={b.x + b.w - 22} y={b.y + 38} size={25} w={600} c={LABEL} anchor="end">{OTHERS[i].kind}</T>
        </g>
      ))}
      <path d={`M${CHIPS[0].x + CHIPS[0].w} ${CHIPS[0].y + 38}H438V268H470M${CHIPS[1].x + CHIPS[1].w} ${CHIPS[1].y + 38}H438V268`} fill="none" stroke={EDGE} strokeWidth="5" strokeLinejoin="round" />
      <path d={box(CARD.x + 38, CARD.y + 34, CARD.w, CARD.h)} fill="#26301D" opacity="0.2" />
      <Raised b={CARD} by={25} fill="#FFFDF4">
        <rect x={CARD.x + 8} y={CARD.y} width={CARD.w - 16} height="7" fill={GOLD} />
        <T x={CARD.x + 28} y={CARD.y + 42} size={25} w={600} c={LABEL}>{IDEA.kind}</T>
        {IDEA.title.map((line, i) => <T key={line} x={CARD.x + 27} y={CARD.y + 90 + i * 49} size={48} w={600}>{line}</T>)}
        {WHY.map((line, i) => <T key={line} x={CARD.x + 28} y={CARD.y + 175 + i * 31} size={27} c={SOFT}>{line}</T>)}
      </Raised>
      {CHIPS.map((c, i) => <Raised key={SKILLS[i]} b={c} by={9} fill={GOLD}><T x={c.x + c.w / 2} y={c.y + 41} size={30} w={600} anchor="middle">{SKILLS[i]}</T></Raised>)}

      <T x={40} y={506} size={29} w={600}>Your money lasts</T>
      <T x={40} y={594} size={56} w={600} c="#8A7D68">{String(plan.months)}</T>
      <path d="M108 575H158M142 559L158 575L142 591" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <T x={178} y={597} size={92} w={600} c={LEAF}>{String(extended)}</T>
      <T x={298} y={595} size={36}>months</T>
      <T x={40} y={644} size={26} c={SOFT}>if that income starts</T>
      <T x={40} y={676} size={26} c={SOFT}>{`in month ${FROM}`}</T>
      <path d="M1166 446V486" stroke={LEAF} strokeWidth="6" />
      <Raised b={{ x: 942, y: 362, w: 232, h: 78 }} by={12} fill="#8FB87A" side={LEAF}>
        <T x={1058} y={392} size={24} w={600} anchor="middle">Example income</T>
        <T x={1058} y={425} size={29} w={700} anchor="middle">{`+$${INCOME.toLocaleString("en-US")} a month`}</T>
      </Raised>
      {Array.from({ length: 24 }, (_, i) => {
        const b = { x: 458 + (i % 12) * 61, y: 488 + Math.floor(i / 12) * 88, ...CELL }, old = i < plan.months;
        return <Raised key={i} b={b} by={old ? 7 : 15} fill={old ? "#E9C95A" : "#8FB87A"} side={old ? EDGE : LEAF}><T x={b.x + b.w / 2} y={b.y + 40} size={27} w={600} anchor="middle">{String(i + 1)}</T></Raised>;
      })}
    </>
  );
}

export function UnfoldScreen() {
  return <svg viewBox="0 0 1280 800" role="img" aria-label={`Quit Your Life and Travel: two skills lead to three ideas, AI Workflow Consultant for Small Businesses comes forward, and an example income takes savings from ${plan.months} months to ${extended}`}><Page /><Front /></svg>;
}
export function UnfoldBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Page /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Front /></svg>
    </div>
  );
}
