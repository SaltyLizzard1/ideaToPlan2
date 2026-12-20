import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import InquiryCTA from "@/components/InquiryCTA";
import ArchitectureDiagram from "@/components/case-study/ArchitectureDiagram";
import {
  EVIDENCE_LABEL,
  EVIDENCE_NOTE,
  QYLAT_ANALYTICS_PUBLISH_READY,
  QYLAT_ANALYTICS_SCREENSHOTS,
  type Evidence,
} from "@/lib/caseStudies";

// I1: QYLAT Analytics case study. A static page. It reads no database, calls no
// API and touches nothing in the planning app, payments or intake.
//
// Every claim carries an evidence class. Sources, all checked 20 Dec 2026:
//   verified   - SaltyLizzard1/QYLAT-Analytics at 2babcd8: vercel.json (4 crons),
//                db/migrations (15, 14 with rollback; 008 holds classify_click,
//                its trigger and the human_clicks view), db/reconcile_clicks.sql,
//                tests/*.test.mjs (90 passing, re-run 20 Dec 2026),
//                lib/cohort.ts, lib/combined.ts, scripts/check-at-age.mjs.
//   documented - the "Data facts" section of that repository's CLAUDE.md.
// The 163 of 163 click reconciliation (11 Nov 2026) is deliberately absent: it
// has no record in the repository. Add it only after a fresh, dated run.

const TITLE = "QYLAT Analytics: making social and web numbers agree";
const DESCRIPTION =
  "How I traced inflated clicks to link-preview crawlers, reconciled cross-posted figures and stopped daily snapshots from double counting, in an internal reporting system I built for my own brand.";

export const metadata: Metadata = {
  title: `${TITLE} | IdeaToPlan`,
  description: DESCRIPTION,
  alternates: { canonical: "/case-studies/qylat-analytics" },
  robots: QYLAT_ANALYTICS_PUBLISH_READY
    ? { index: true, follow: true }
    : { index: false, follow: false },
  // Declared in full: a child route's openGraph replaces the root layout's,
  // so leaving images out here would drop the share image.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://ideatoplan.to/case-studies/qylat-analytics",
    siteName: "IdeaToPlan",
    type: "article",
    images: [{ url: "/og-ideatoplan-dark.png", width: 1200, height: 630, alt: "IdeaToPlan" }],
  },
};

// Colours, on the light About-page background.
const INK = "#0D1117";
const BODY = "#3A3A36";
const MUTED = "#5A5A55";
const EYEBROW = "#8B6914";
const CARD_BORDER = "#E6DFC9";

const CHIP: Record<Evidence, { bg: string; fg: string }> = {
  verified: { bg: "#E4EFE6", fg: "#1D4A29" },
  documented: { bg: "#F4EAD0", fg: "#5A3F06" },
  reported: { bg: "#ECECEC", fg: "#3A3A3A" },
};

function EvidenceChip({ kind }: { kind: Evidence }) {
  const c = CHIP[kind];
  return (
    <span
      className="inline-block rounded-full font-sans text-xs font-medium whitespace-nowrap"
      style={{ background: c.bg, color: c.fg, padding: "0.2rem 0.65rem" }}
    >
      {EVIDENCE_LABEL[kind]}
    </span>
  );
}

function Eyebrow({ children, color = EYEBROW }: { children: React.ReactNode; color?: string }) {
  return (
    <p className="font-sans uppercase text-xs mb-s3" style={{ color, letterSpacing: "0.22em" }}>
      {children}
    </p>
  );
}

function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="font-serif font-bold leading-tight mb-s4"
      style={{ color: INK, fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}
    >
      {children}
    </h2>
  );
}

function P({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-sans ${className}`} style={{ color: BODY, fontSize: "1.05rem", lineHeight: 1.75 }}>
      {children}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

const KEY_FACTS: { figure: string; label: string }[] = [
  { figure: "4", label: "scheduled daily syncs: Meta, GA4, YouTube, YouTube Analytics" },
  { figure: "90", label: "automated tests in 7 files, all passing" },
  { figure: "15", label: "database migrations, 14 with a rollback script" },
  { figure: "24", label: "dashboard and admin pages" },
];

type Stage = { label: string; evidence: Evidence; text: React.ReactNode };
type Investigation = { id: string; number: string; title: string; summary: string; stages: Stage[] };

const INVESTIGATIONS: Investigation[] = [
  {
    id: "link-preview-crawlers",
    number: "01",
    title: "Inflated traffic from link-preview crawlers",
    summary: "The dashboard was counting robots as people, and an alert said traffic had stopped arriving.",
    stages: [
      {
        label: "Business problem",
        evidence: "documented",
        text: (
          <>
            The dashboard reported 35 clicks on my Instagram links and raised an alert that the
            traffic was not reaching the website. If the figure was right, the content plan was
            failing. If it was wrong, acting on it would change a plan for no reason.
          </>
        ),
      },
      {
        label: "Investigation",
        evidence: "documented",
        text: (
          <>
            I read the raw browser signature of every click. Meta fetches each shared link to build
            its preview card, sometimes declaring itself and sometimes presenting as an ordinary
            browser. Those fetches were 38 of the first 58 click records. Of the 35 Instagram clicks,
            13 were people.
          </>
        ),
      },
      {
        label: "Engineering decision",
        evidence: "verified",
        text: (
          <>
            I moved classification into a single database function, run by a trigger on every new
            click, with no second copy in application code to drift out of step. A click counts as a
            person only with positive evidence, such as an in-app browser signature. Clicks that
            could be either are kept as uncertain instead of guessed. The raw signature is the stored
            fact, so a rule change re-judges history instead of splitting the totals into a before and
            an after.
          </>
        ),
      },
      {
        label: "Validation",
        evidence: "verified",
        text: (
          <>
            Every figure reads one view of human clicks. A reconciliation query in the repository
            checks, link by link, that human, uncertain, crawler and test clicks add up to the total.
            My own test clicks are marked and excluded: six of the 21 clicks the dashboard once
            counted as people were mine.
          </>
        ),
      },
      {
        label: "Business value",
        evidence: "documented",
        text: (
          <>
            Traffic decisions rest on people, not preview robots. The false alert went away, and
            anyone with database access can re-check the count. When a Google crawler later arrived
            looking like an Android phone, it was spotted on review and added to the rules in one
            place.
          </>
        ),
      },
    ],
  },
  {
    id: "cross-posted-content",
    number: "02",
    title: "Reconciling cross-posted content",
    summary: "The Instagram app and Meta's own API disagreed by more than five to one on the same post.",
    stages: [
      {
        label: "Business problem",
        evidence: "documented",
        text: (
          <>
            For a carousel posted to Instagram and Facebook together, the Instagram app showed 1,086
            views. Meta&apos;s API returned 206 for the same post. Two official numbers that far apart
            make people distrust both, and the report along with them.
          </>
        ),
      },
      {
        label: "Investigation",
        evidence: "documented",
        text: (
          <>
            I collected the linked Facebook copy the same afternoon: 880 views. 206 plus 880 is
            1,086. Likes and comments matched the same way: 15 plus 32 is 47, and 0 plus 15 is 15. The
            app&apos;s viewer count also equalled the API&apos;s Instagram reach.
          </>
        ),
      },
      {
        label: "Engineering decision",
        evidence: "verified",
        text: (
          <>
            The sums point to the app adding both accounts together while the API reports Instagram
            alone. So wherever a post has a linked
            copy, an Instagram figure shown on its own is labelled Instagram-only, with the combined
            views beside it. Only views are combined, and the total is called reported views, never
            unique viewers, because one person who sees both copies counts twice. Posts are linked only
            when confirmed by hand or when their captions match exactly, never on a guess.
          </>
        ),
      },
      {
        label: "Validation",
        evidence: "documented",
        text: (
          <>
            Exact arithmetic across three separate metrics. I also recorded what was not observed:
            the app never showed its own per-account breakdown, so the addition is inferred from the
            sums, not seen. That limit is written down next to the rule.
          </>
        ),
      },
      {
        label: "Business value",
        evidence: "documented",
        text: (
          <>
            A report that agrees with what a stakeholder sees in the app, with the difference
            explained, instead of two numbers and an argument about which one is right.
          </>
        ),
      },
    ],
  },
  {
    id: "cumulative-snapshots",
    number: "03",
    title: "Preventing duplicate reporting from cumulative snapshots",
    summary: "Running totals were being added up as if they were new activity.",
    stages: [
      {
        label: "Business problem",
        evidence: "documented",
        text: (
          <>
            Post figures are stored as one snapshot per post per day. A total built by adding those
            snapshots looks right on the first day and counts the same views again every day after.
            Follower history had the same flaw: a running follower total was stored as daily gains,
            so a Facebook Page with 14 followers showed 90 new followers in a week.
          </>
        ),
      },
      {
        label: "Investigation",
        evidence: "documented",
        text: (
          <>
            I traced each inflated figure back to a field that was cumulative but treated as new
            activity, and checked which platform metrics are true daily figures. I also found that
            views roughly double in a post&apos;s first 48 hours, so comparing yesterday&apos;s post
            with one from June measures age, not performance.
          </>
        ),
      },
      {
        label: "Engineering decision",
        evidence: "verified",
        text: (
          <>
            Every figure reads the latest snapshot per post, never a sum across days. Follower gains
            come from the platform&apos;s daily-gain metric. Posts are compared at the same age, using
            the latest snapshot at or before that age and never a later one, and any lifetime total
            is labelled lifetime.
          </>
        ),
      },
      {
        label: "Validation",
        evidence: "verified",
        text: (
          <>
            Automated tests cover the same-age rule and the follower figures. A separate check script
            holds the database query and the plain-code version of the rule against each other on
            every post.
          </>
        ),
      },
      {
        label: "Business value",
        evidence: "documented",
        text: (
          <>
            Figures that stay correct as data accumulates, with no silent double counting, and
            comparisons that show which content performs rather than which content is oldest.
          </>
        ),
      },
    ],
  },
];

const OTHER_FINDINGS: string[] = [
  "Facebook returns profile and cover photo changes as posts. They were 8 of the first 26 Facebook records and dragged the median down from 42 views to 24. They are now recorded but kept out of performance figures. Nothing is deleted.",
  "Google Analytics revises recent days for up to 48 hours, so the sync re-reads a window and overwrites it instead of appending yesterday once.",
  "The server works in UTC and I read the dashboard in Thailand, so a post published at 05:30 was dated the day before. Every date is now formatted in the reader's time zone.",
];

const VERIFICATION: string[] = [
  "90 automated tests in 7 files pass: alerts, cohorts, definitions, followers, funnel, scope and themes. Re-run on 20 December 2026.",
  "15 database migrations, 14 with a rollback script.",
  "A click reconciliation query that checks the dashboard against the raw records.",
  "Four scheduled daily syncs, defined in the deployment configuration.",
];

const CAPABILITIES: { title: string; text: string }[] = [
  {
    title: "Business reporting",
    text: "Dashboards whose figures agree with each other and with the source systems, where every definition is written down and every number can be traced back to raw data.",
  },
  {
    title: "Systems integration",
    text: "Connecting third-party APIs with different authentication, limits and revision windows, on a schedule, with failures logged rather than lost.",
  },
  {
    title: "MSP requirements",
    text: "The same problems appear when an MSP brings PSA, RMM, licensing and billing data together: devices or seats counted twice across tools, running totals read as monthly figures, vendor portals that disagree with invoices. I build the reconciliation layer that makes those figures defensible to a client.",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function QylatAnalyticsCaseStudy() {
  // Placeholders show on previews and local builds only. On production a slot
  // without an approved image is left out, and the section disappears if none
  // are ready.
  const isProduction = process.env.VERCEL_ENV === "production";
  const screenshots = QYLAT_ANALYTICS_SCREENSHOTS.filter((s) => s.src || !isProduction);

  return (
    <>
      <main style={{ background: "#FDFCF9" }}>
        {/* Intro and executive summary */}
        <section className="section-y" style={{ paddingTop: "clamp(28px, 4vw, 48px)" }}>
          <div className="page-container">
            <div className="measure-text">
              <Eyebrow>Case study · Internal project</Eyebrow>
              <h1
                className="font-serif font-bold leading-tight mb-s5"
                style={{ color: INK, fontSize: "clamp(2.1rem, 4.5vw, 3.2rem)" }}
              >
                QYLAT Analytics: making social and web numbers agree
              </h1>
              <p
                className="font-sans text-sm rounded-lg mb-s6"
                style={{ color: BODY, background: "#F4EFE1", padding: "0.75rem 1rem", lineHeight: 1.6 }}
              >
                QYLAT Analytics is an internal project. I designed, built and run it independently for
                my own travel brand, Quit Your Life and Travel. No client commissioned it.
              </p>

              <H2>Executive summary</H2>
              <div className="flex flex-col gap-s4">
                <P>
                  My brand publishes on Instagram, Facebook and YouTube and sends people to its
                  website. Each platform reports differently, and several of those reports disagreed
                  with each other or with the platform&apos;s own app. I needed one set of figures I
                  could trust when making decisions.
                </P>
                <P>
                  I built a reporting system that brings every source into one database on a daily
                  schedule. Collecting the data was the easy part. The work that mattered was finding
                  where the numbers were wrong, proving why, and fixing the definition so the same
                  mistake cannot come back.
                </P>
                <P>
                  Three examples below show that process end to end: robots counted as visitors,
                  cross-posted content reported two ways, and daily snapshots counted twice.
                </P>
              </div>
            </div>

            <dl className="grid grid-cols-2 md:grid-cols-4 grid-gap mt-s6" style={{ marginTop: "40px" }}>
              {KEY_FACTS.map((f) => (
                <div
                  key={f.label}
                  className="rounded-xl card-pad"
                  style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}` }}
                >
                  <dt className="sr-only">{f.label}</dt>
                  <dd
                    className="font-serif font-bold"
                    style={{ color: INK, fontSize: "2.4rem", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}
                  >
                    {f.figure}
                  </dd>
                  <dd className="font-sans text-sm mt-s2" style={{ color: MUTED, lineHeight: 1.5 }}>
                    {f.label}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-s4">
              <EvidenceChip kind="verified" />{" "}
              <span className="font-sans text-xs" style={{ color: MUTED }}>
                Checked in the repository on 20 December 2026.
              </span>
            </div>
          </div>
        </section>

        {/* How to read the evidence labels */}
        <section style={{ background: "#F7F3E8" }}>
          <div className="page-container py-s6">
            <div className="measure-text">
              <p className="font-sans text-sm font-semibold mb-s3" style={{ color: INK }}>
                How to read the labels on this page
              </p>
              <ul className="flex flex-col gap-s3">
                {(["verified", "documented"] as Evidence[]).map((kind) => (
                  <li key={kind} className="flex flex-col sm:flex-row sm:items-start gap-s2">
                    <span className="shrink-0">
                      <EvidenceChip kind={kind} />
                    </span>
                    <span className="font-sans text-sm" style={{ color: BODY, lineHeight: 1.6 }}>
                      {EVIDENCE_NOTE[kind]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="section-y">
          <div className="page-container">
            <div className="measure-text mb-s6">
              <Eyebrow>Architecture</Eyebrow>
              <H2>Four stages, one place each rule lives</H2>
              <P>
                Every source lands in one PostgreSQL database. The rules that decide what counts, such
                as which clicks are people, live in the database itself, so every page of the
                dashboard reads the same definition.
              </P>
            </div>
            <ArchitectureDiagram />
          </div>
        </section>

        {/* Investigations */}
        <section className="section-y" style={{ background: "#FFFFFF" }}>
          <div className="page-container">
            <div className="measure-text mb-s6">
              <Eyebrow>The work</Eyebrow>
              <H2>Three problems, investigated and fixed</H2>
              <P>
                Each is a real failure found during the build, recorded in the project&apos;s
                engineering notes at the time, with the rule that now prevents it.
              </P>
            </div>

            <div className="flex flex-col" style={{ gap: "56px" }}>
              {INVESTIGATIONS.map((inv) => (
                <article key={inv.id} id={inv.id} aria-labelledby={`${inv.id}-title`}>
                  <div className="measure-text mb-s5">
                    <p className="font-serif font-bold" style={{ color: EYEBROW, fontSize: "1.1rem" }}>
                      {inv.number}
                    </p>
                    <h3
                      id={`${inv.id}-title`}
                      className="font-serif font-bold leading-tight mb-s2"
                      style={{ color: INK, fontSize: "clamp(1.4rem, 2.6vw, 1.85rem)" }}
                    >
                      {inv.title}
                    </h3>
                    <p className="font-sans" style={{ color: MUTED, fontSize: "1rem", lineHeight: 1.6 }}>
                      {inv.summary}
                    </p>
                  </div>
                  <dl
                    className="measure-text rounded-xl overflow-hidden"
                    style={{ border: `1px solid ${CARD_BORDER}` }}
                  >
                    {inv.stages.map((s, i) => (
                      <div
                        key={s.label}
                        className="grid md:grid-cols-[200px_1fr] gap-s2 md:gap-s5 card-pad"
                        style={{
                          background: i % 2 === 0 ? "#FDFCF9" : "#FFFFFF",
                          borderTop: i === 0 ? "none" : `1px solid ${CARD_BORDER}`,
                        }}
                      >
                        <dt className="flex flex-col items-start gap-s2">
                          <span className="font-sans font-semibold text-sm" style={{ color: INK }}>
                            {s.label}
                          </span>
                          <EvidenceChip kind={s.evidence} />
                        </dt>
                        <dd className="font-sans" style={{ color: BODY, fontSize: "1rem", lineHeight: 1.7 }}>
                          {s.text}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>

            <div className="measure-text" style={{ marginTop: "56px" }}>
              <h3 className="font-serif font-bold mb-s3" style={{ color: INK, fontSize: "1.4rem" }}>
                Found the same way
              </h3>
              <div className="mb-s3">
                <EvidenceChip kind="documented" />
              </div>
              <ul className="flex flex-col gap-s3 list-disc pl-s5">
                {OTHER_FINDINGS.map((f) => (
                  <li key={f} className="font-sans" style={{ color: BODY, fontSize: "1rem", lineHeight: 1.7 }}>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Screenshots */}
        {screenshots.length > 0 && (
          <section className="section-y">
            <div className="page-container">
              <div className="measure-text mb-s6">
                <Eyebrow>The dashboard</Eyebrow>
                <H2>What it looks like in use</H2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 grid-gap">
                {screenshots.map((s) => (
                  <figure key={s.id} className="flex flex-col gap-s3">
                    {s.src ? (
                      <Image
                        src={s.src}
                        alt={s.alt}
                        width={s.width}
                        height={s.height}
                        className="w-full h-auto rounded-xl"
                        style={{ border: `1px solid ${CARD_BORDER}` }}
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={`Placeholder: ${s.alt}`}
                        className="w-full rounded-xl flex items-center justify-center text-center p-s5"
                        style={{
                          aspectRatio: `${s.width} / ${s.height}`,
                          border: "2px dashed #C9B98A",
                          background: "#FAF6EA",
                        }}
                      >
                        <span className="font-sans text-sm" style={{ color: "#6B5A2E" }}>
                          Preview only: screenshot to be supplied and approved by Liz.
                          <br />
                          {s.alt}.
                        </span>
                      </div>
                    )}
                    <figcaption className="font-sans text-sm" style={{ color: MUTED, lineHeight: 1.6 }}>
                      {s.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Verification */}
        <section className="section-y" style={{ background: "#FFFFFF" }}>
          <div className="page-container">
            <div className="measure-text">
              <Eyebrow>Verification</Eyebrow>
              <H2>How the work is checked</H2>
              <div className="mb-s4">
                <EvidenceChip kind="verified" />
              </div>
              <ul className="flex flex-col gap-s3 list-disc pl-s5">
                {VERIFICATION.map((v) => (
                  <li key={v} className="font-sans" style={{ color: BODY, fontSize: "1rem", lineHeight: 1.7 }}>
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* What this means for a client */}
        <section className="section-y">
          <div className="page-container">
            <div className="measure-text mb-s6">
              <Eyebrow>For your business</Eyebrow>
              <H2>Where this applies</H2>
              <P>
                The platforms here are social media, but the problems are not. Any business that
                reports from more than one system meets them sooner or later.
              </P>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 grid-gap">
              {CAPABILITIES.map((c) => (
                <div
                  key={c.title}
                  className="rounded-xl card-pad"
                  style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}` }}
                >
                  <h3 className="font-serif font-bold mb-s3" style={{ color: INK, fontSize: "1.35rem" }}>
                    {c.title}
                  </h3>
                  <p className="font-sans" style={{ color: BODY, fontSize: "1rem", lineHeight: 1.7 }}>
                    {c.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Inquiry CTA */}
        <section className="section-y" style={{ background: "#0D1117" }}>
          <div className="page-container">
            <div className="measure flex flex-col items-center text-center">
              <Eyebrow color="#C9A030">Work with me</Eyebrow>
              <h2
                className="font-serif font-bold leading-tight mb-s4"
                style={{ color: "#F5F0E8", fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)" }}
              >
                Have figures that do not agree?
              </h2>
              <p
                className="font-sans mb-s6"
                style={{ color: "#D0D0D0", fontSize: "1.05rem", lineHeight: 1.75 }}
              >
                Tell me what you are trying to fix or build and which systems are involved. A few
                lines are enough to start.
              </p>
              <InquiryCTA source="QYLAT Analytics case study" noteColor="#a89f8a" />
              <p className="font-sans text-sm mt-s6" style={{ color: "#a89f8a" }}>
                Or{" "}
                <Link href="/contact" style={{ color: "#E8C84A", textDecoration: "underline" }}>
                  see other ways to get in touch
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
