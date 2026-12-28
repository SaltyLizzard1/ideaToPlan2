import type { ReactNode } from "react";
import Link from "next/link";
import ExhibitLogo from "@/components/exhibit/ExhibitLogo";
import s from "@/components/exhibit/exhibit.module.css";
import l from "./lab.module.css";
import { inquiryMailto } from "@/lib/inquiry";

/** Header and headline: identical HTML around every renderer. */
export default function LabShell({ children, inquiry = false, logo, talkClass, offer, work = "/case-studies/qylat-analytics" }: { work?: string; children: ReactNode; /** One sentence saying what is for sale and to whom. For review. */ offer?: string; inquiry?: boolean; logo?: ReactNode; talkClass?: { wide: string; phone: string } }) {
  return (
    <div className={s.page}>
      <section className={s.hero} aria-labelledby="lab-title">
        <header className={s.header}>
          <Link href="/prototype/analytics-lab" className={s.brand}>{logo ?? <ExhibitLogo className={s.brand} markClass={s.mark} wordClass={s.word} />}</Link>
          <nav className={s.nav} aria-label="Prototype navigation">
            <Link href={work}>Work</Link>
            <Link href="/about">About</Link>
            <span className={s.navRule} aria-hidden="true" />
            <a href={inquiryMailto("Homepage prototype")} className={talkClass?.wide ?? s.talk}>Let&apos;s talk</a>
          </nav>
          {/* The full menu is hidden on phones; the inquiry link never is. */}
          {inquiry && <a href={inquiryMailto("Homepage prototype")} className={talkClass?.phone ?? l.talkSmall}>Let&apos;s talk</a>}
        </header>
        <div className={`${s.intro} ${offer ? l.withOffer : ""}`}>
          <h1 id="lab-title" className={s.headline}>Complex problems.<span>Intelligent solutions.</span></h1>
          {offer ? <p className={l.offer}>{offer}</p> : <span className={s.rule} aria-hidden="true" />}
        </div>
        {children}
      </section>
      <p className={`${s.protoMark} ${inquiry ? l.markLow : ""}`}>Prototype · synthetic data</p>
    </div>
  );
}
