import Link from "next/link";
import { inquiryMailto } from "@/lib/inquiry";
import LiveDashboard from "./LiveDashboard";
import w from "./work.module.css";

// Every figure comes from the QYLAT Analytics case study (app/case-studies/qylat-analytics),
// which records its source. The 163/163 reconciliation claim is left out until it is re-run.

const HUMAN = 13, CLICKS = 35;

const Clicks = () => (
  <figure className={w.figure}>
    <div className={w.dots} aria-hidden="true">{Array.from({ length: CLICKS }, (_, i) => <i key={i} data-on={i < HUMAN ? "" : undefined} />)}</div>
    <figcaption><b>{CLICKS}</b> clicks on my Instagram links, <b className={w.lit}>{HUMAN}</b> from people</figcaption>
  </figure>
);

const Views = () => (
  <figure className={w.figure}>
    <div className={w.sum}>
      <p><span>What the app said</span><b>1,086</b></p>
      <div className={w.split} aria-hidden="true"><i style={{ flexGrow: 206 }} /><i style={{ flexGrow: 880 }} /></div>
      <div className={w.parts}><p><span>Instagram</span><b className={w.lit}>206</b></p><p><span>Facebook</span><b className={w.pale}>880</b></p></div>
    </div>
    <figcaption>The same post, on two platforms</figcaption>
  </figure>
);

const Followers = () => (
  <figure className={w.figure}>
    <div className={w.versus}>
      <p><b className={w.wrong}>90</b><span>new followers that week, according to the report</span></p>
      <p><b className={w.lit}>14</b><span>followers the page had in total</span></p>
    </div>
  </figure>
);

const FINDINGS = [
  { title: "Robots were being counted as people", art: <Clicks />,
    text: "The dashboard showed 35 clicks on my Instagram links and then warned me that the traffic wasn't reaching the website. I went through every click, and 13 of them were people. When you share a link, Meta's robots open it to build the preview picture, and those visits were being counted too. Now every click is sorted before it reaches a report." },
  { title: "One post had two official view counts", art: <Views />,
    text: "The Instagram app said a post had 1,086 views, and Meta's own data feed said 206. The same post was also on Facebook, where it had 880, and 206 plus 880 is 1,086. The app appears to add the two together, so the dashboard now shows both numbers and says which is which." },
  { title: "A page with 14 followers gained 90 in a week", art: <Followers />,
    text: "Obviously it didn't. The running total was being saved as if it were new followers every day, so the same people were counted again and again. The dashboard now uses the platform's own daily count." },
];

const HOW = [
  ["It collects every day", "Instagram, Facebook, YouTube and Google Analytics each send their numbers on a schedule."],
  ["The rules live in one place", "What counts as a click or a view is decided once, in the database, so every page gives the same answer."],
  ["The math gets checked", "90 automated tests cover things like follower counts and comparing posts at the same age."],
];

const HELPS = [
  ["If your monthly report takes days", "I connect the systems it comes from, so the report is ready when you need it and any number can be traced back to its source."],
  ["If two systems disagree", "I find out which one is right and why, and then I fix the cause so it doesn't happen again next month."],
  ["If you run an IT service company", "The same device or license often gets counted twice across your PSA, RMM and billing. I build the part that catches it, so you can defend the number to your client."],
];

export default function MarketingDashboard() {
  return (
    <article id="marketing-dashboard" className={w.project} aria-labelledby="md-title">
      <section className={w.open}>
        <div className={w.lead}>
          <h1 id="md-title">Marketing Dashboard</h1>
          <p className={w.intro}>I post on Instagram, Facebook and YouTube and send people to my website. Every platform counts differently, and sometimes the same post had two official numbers.</p>
          <p>So I built one dashboard that reads all of them, and then I went looking for why the numbers were wrong.</p>
          <p className={w.links}>
            <a href="#findings" className={w.button}>See what I found</a>
            <Link href="/case-studies/qylat-analytics">Read the full case study</Link>
          </p>
        </div>
        <div className={w.screen}><LiveDashboard /></div>
        <p className={w.note}>This is my own system, built for my travel brand, Quit Your Life and Travel. The numbers on this screen are made up. The findings below are real.</p>
      </section>

      <section id="findings" className={w.findings} aria-labelledby="f-title">
        <h2 id="f-title">Three numbers that were wrong</h2>
        {FINDINGS.map((f) => (
          <div key={f.title} className={w.finding}>
            {f.art}
            <div><h3>{f.title}</h3><p>{f.text}</p></div>
          </div>
        ))}
      </section>

      <section className={w.how} aria-labelledby="h-title">
        <h2 id="h-title">How it works</h2>
        <ol>{HOW.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ol>
      </section>

      <section className={w.helps} aria-labelledby="b-title">
        <h2 id="b-title">Where this helps your business</h2>
        <dl>{HELPS.map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{x}</dd></div>)}</dl>
        <p className={w.links}>
          <a href={inquiryMailto("Marketing Dashboard")} className={w.button}>Discuss your project</a>
          <Link href="/case-studies/qylat-analytics">Read the full case study</Link>
          <Link href="/prototype/analytics-lab/portfolio">Back to all projects</Link>
        </p>
      </section>
    </article>
  );
}
