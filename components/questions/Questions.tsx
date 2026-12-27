import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { AS_IS, ON_SCREEN, Say, Shell, V } from "@/components/quizwalk/QuizWalk";

// One still, for approval before anything moves. Three questions a visitor asks,
// each answered by a real tool on the site: What's Stopping You, the Leap
// Calculator and Discover Your Idea. Shown at the third question. The first two
// answers are an example. The three matches are real, from one of Liz's own
// results (December 2026); titles are shortened.
// Moving on: each question in turn is the clear one and carries the link.

const INK = V("#2D1A00"), QUIET = V("#7d8478"), LEAF = V("#5e7a4e"), GOLD = V("#c9a030"), SHADE = V("#2c3340");
const ASKED = [
  { lines: ["Am I ready to go?"], answer: "Money is in the way", y: 146 },
  { lines: ["How long will", "my money last?"], answer: "11 months", y: 266 },
];

function Card({ x, y, w, h, turn, front, children }: { x: number; y: number; w: number; h: number; turn: number; front?: boolean; children: React.ReactNode }) {
  const lift = front ? 18 : 7;
  return (
    <g transform={`rotate(${turn} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x - 6} y={y + lift * 0.4} width={w + 14} height={h + lift} rx="28" fill={SHADE} opacity={front ? 0.07 : 0.04} />
      <rect x={x + 2} y={y + lift * 0.5} width={w} height={h + lift * 0.35} rx="24" fill={SHADE} opacity={front ? 0.1 : 0.06} />
      <rect x={x} y={y} width={w} height={h} rx="22" fill={V("#fffefb")} stroke={V("#ddd8d0")} strokeWidth="1.5" />
      {children}
    </g>
  );
}

function Front() {
  return (
    <>
      {ASKED.map((q) => (
        <g key={q.answer}>
          {q.lines.map((line, i) => <Say key={line} x={74} y={q.y + i * 48} size={48} serif c={QUIET}>{line}</Say>)}
          <Say x={74} y={q.y + (q.lines.length - 1) * 48 + 42} size={29} w={600} c={LEAF}>{q.answer}</Say>
        </g>
      ))}
      <rect x="48" y="424" width="4" height="196" rx="2" fill={GOLD} />
      <Say x={74} y={474} size={70} serif c={INK}>How will I</Say>
      <Say x={74} y={542} size={70} serif c={INK}>support myself?</Say>
      <Say x={74} y={606} size={28} w={600} c={INK}>See how it works</Say>
      <path d="M318 586L334 597L318 608Z" fill={INK} />

      <Card x={650} y={98} w={516} h={200} turn={2.4}>
        <Say x={684} y={142} size={24} w={600} c={LEAF}>REMOTE JOB</Say>
        <Say x={683} y={192} size={39} serif c={INK}>Customer Success Manager</Say>
      </Card>
      <Card x={650} y={478} w={516} h={196} turn={-2.4}>
        <Say x={684} y={574} size={24} w={600} c={LEAF}>BUSINESS</Say>
        <Say x={683} y={624} size={50} serif c={INK}>AI Tools Educator</Say>
      </Card>
      <Card x={590} y={224} w={584} h={296} turn={0} front>
        <Say x={628} y={284} size={26} w={600} c={LEAF}>FREELANCE</Say>
        <Say x={626} y={358} size={74} serif c={INK}>AI Workflow</Say>
        <Say x={626} y={426} size={74} serif c={INK}>Consultant</Say>
        <Say x={628} y={478} size={31} c={V("#6b707a")}>for Small Businesses</Say>
      </Card>
    </>
  );
}

export function QuestionsScreen() {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel, an example visitor: Am I ready to go? How long will my money last? How will I support myself? The third is answered with three matches: AI Workflow Consultant, Customer Success Manager and AI Tools Educator">
      <g style={ON_SCREEN}><Shell note="Example visitor" /><Front /></g>
    </svg>
  );
}
export function QuestionsBreakout() {
  return (
    <div className={d.breakout} style={AS_IS} aria-hidden="true">
      <div className={a.sheet} style={{ filter: "none" }}><svg viewBox="0 0 1280 800"><Shell note="Example visitor" /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`}><Front /></svg>
    </div>
  );
}
