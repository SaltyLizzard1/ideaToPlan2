import type { ReactNode } from "react";
import { SCORES } from "@/components/journey/model";
import { PROFILE } from "@/components/assessment/demo";
import { runway, SAVINGS, usd } from "@/components/runway/model";
import q from "./qylat.module.css";

// The QYLAT screen at full size: ordinary type sizes, and the working behind
// each result. Real: questions, answers on offer, scoring, wording, cost lines,
// formula, and the three matches (from one of Liz's own results, titles
// shortened). Example: this visitor's answers, savings and changes. Income
// range, saturation and market figures are left out: they have no source.

/** The four money questions, with the answers that journey/model.ts scores 2, 0, 0 and 1. */
const MONEY = [
  ["If your income stopped, how long would savings last?", "Four to nine months", 2],
  ["How much of your income would survive the move?", "None of it", 0],
  ["Do you know what life there would cost?", "I have not looked", 0],
  ["What is your debt situation?", "Manageable, but it would follow me", 1],
] as const;
if (MONEY.reduce((a, m) => a + m[2], 0) !== SCORES.runway) throw new Error("The money answers no longer add up to the score shown");
const AREAS = [["untethering", "Untethering"], ["runway", "Runway (money)"], ["logistics", "Logistics"], ["momentum", "Momentum"]] as const;

const before = runway({}), after = runway({ dining: 100, entertainment: 100 });
const COSTS = [["rent", "Rent"], ["groceries", "Groceries"], ["insurance", "Insurance"], ["transport", "Transport"], ["dining", "Dining out"], ["entertainment", "Entertainment"], ["misc", "Everything else"]] as const;
const other = after.items.misc + after.items.electric + after.items.internet + after.items.phone + after.items.coworking + after.items.laundry;
const cost = (id: (typeof COSTS)[number][0]) => (id === "misc" ? other : after.items[id]);
const subtotal = COSTS.reduce((a, [id]) => a + cost(id), 0);

const Tag = ({ children }: { children: ReactNode }) => <p className={q.tag}>{children}</p>;
const Bars = ({ slim }: { slim?: boolean }) => (
  <div className={q.bars} data-slim={slim ? "" : undefined}>
    {AREAS.map(([id, label]) => (
      <div key={id} data-low={id === "runway" ? "" : undefined}>
        <span>{label}</span><i><b style={{ width: `${(SCORES[id] / 12) * 100}%` }} /></i><span>{SCORES[id]} / 12</span>
      </div>
    ))}
  </div>
);
const Months = () => <div className={q.months}>{Array.from({ length: 12 }, (_, i) => <i key={i} data-on={i < after.months ? "" : undefined}>{i + 1}</i>)}</div>;

function Overview() {
  return (
    <div className={q.three}>
      <section>
        <Tag>What’s Stopping You</Tag><h3>Am I ready to go?</h3>
        <Bars slim />
        <p className={q.answer}>Money scores lowest</p><p>16 questions show which part of the move needs work first.</p>
      </section>
      <section>
        <Tag>Leap Calculator</Tag><h3>How long will my money last?</h3>
        <Months />
        <p className={q.answer}>{after.months} months</p><p>{usd(SAVINGS)} in savings, {usd(after.arrival)} to get set up, then {usd(after.monthly)} a month.</p>
      </section>
      <section>
        <Tag>Discover Your Idea</Tag><h3>How will I support myself?</h3>
        <ul className={q.list}><li><b>AI Workflow Consultant</b>Freelance</li><li><b>Customer Success Manager</b>Remote job</li><li><b>AI Tools Educator</b>Business</li></ul>
        <p className={q.answer}>Matches with a first step</p><p>Five questions about skills, work style and values.</p>
      </section>
    </div>
  );
}

function Stopping() {
  return (
    <div className={q.two}>
      <section>
        <Tag>What’s Stopping You · 4 of 16 answers</Tag><h3>What they said about money</h3>
        <dl className={q.said}>{MONEY.map(([ask, said]) => <div key={ask}><dt>{ask}</dt><dd>{said}</dd></div>)}</dl>
      </section>
      <section>
        <Tag>Their result</Tag><h3>You’re a Runway Builder.</h3>
        <p>Your bottleneck: money that survives the move.</p>
        <Bars />
        <p className={q.where}>Where they can go next</p>
        <p className={q.links}><span data-main="">Discover Your Idea</span><span>Open the Leap Calculator</span></p>
      </section>
    </div>
  );
}

function Calculator() {
  return (
    <div className={q.two}>
      <section>
        <Tag>Leap Calculator</Tag><h3>What a month costs</h3>
        <table className={q.costs}><tbody>
          {COSTS.map(([id, label]) => <tr key={id}><th scope="row">{label}</th><td>{cost(id) !== before.items[id] && id !== "misc" && <s>{usd(before.items[id])}</s>}{usd(cost(id))}</td></tr>)}
          <tr><th scope="row">20% cushion</th><td>{usd(after.monthly - subtotal)}</td></tr>
          <tr data-total=""><th scope="row">Each month</th><td>{usd(after.monthly)}</td></tr>
        </tbody></table>
      </section>
      <section>
        <Tag>How long it lasts</Tag>
        <p className={q.big}>{after.months} <span>months</span></p>
        <Months />
        <table className={q.costs}><tbody>
          <tr><th scope="row">Savings</th><td>{usd(SAVINGS)}</td></tr>
          <tr><th scope="row">Getting there and set up</th><td>−{usd(after.arrival)}</td></tr>
          <tr data-total=""><th scope="row">Left to live on</th><td>{usd(after.net)}</td></tr>
        </tbody></table>
        <p className={q.tip}>Spending less on dining out and entertainment took it from {before.months} months to {after.months}.</p>
      </section>
    </div>
  );
}

function Idea() {
  const told: [string, string[]][] = [["Skills", PROFILE.hardSkills], ["Strengths", PROFILE.softSkills], ["Work style", PROFILE.workStyle], ["Values", ["Freedom & location independence", "Helping people directly"]], ["Time and income", [`${PROFILE.hoursPerWeek} hours a week`, `${PROFILE.incomeTarget} a month`]]];
  return (
    <div className={q.two}>
      <section>
        <Tag>Discover Your Idea</Tag><h3>What they told it</h3>
        <dl className={q.told}>{told.map(([name, picks]) => <div key={name}><dt>{name}</dt><dd>{picks.map((p) => <span key={p}>{p}</span>)}</dd></div>)}</dl>
      </section>
      <section>
        <Tag>Match 1 · Freelance</Tag><h3>AI Workflow Consultant for Small Businesses</h3>
        <p className={q.where}>Why it fits</p>
        <p className={q.why}>Your <b>AI and automation tools</b> skill combined with <b>technical support and IT</b> experience means you can both design the workflow and troubleshoot when it breaks.</p>
        <p className={q.where}>First step</p>
        <p>Pick 1 real workflow you can automate today.</p>
        <p className={q.where}>Also matched</p>
        <ul className={q.list}><li><b>Customer Success Manager</b>Remote job</li><li><b>AI Tools Educator</b>Business</li></ul>
      </section>
    </div>
  );
}

/** `narrow` is for phones: it flows at its own size instead of being a scaled 1280 x 800 page. */
export default function QylatDetail({ step, narrow }: { step: number; narrow: boolean }) {
  return (
    <div className={q.page} data-narrow={narrow ? "" : undefined}>
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small local logo inside an illustration */}
        <img src="/prototype/qylat/logo.webp" alt="Quit Your Life and Travel" /><span>Example visitor</span>
      </header>
      <div key={step} className={q.body}>{step === 0 ? <Stopping /> : step === 1 ? <Calculator /> : step === 2 ? <Idea /> : <Overview />}</div>
    </div>
  );
}
