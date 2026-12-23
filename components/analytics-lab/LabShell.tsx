import type { ReactNode } from "react";
import Link from "next/link";
import ExhibitLogo from "@/components/exhibit/ExhibitLogo";
import s from "@/components/exhibit/exhibit.module.css";
import l from "./lab.module.css";
import { inquiryMailto } from "@/lib/inquiry";

/** Header and headline: identical HTML around every renderer. */
export default function LabShell({ children, inquiry = false }: { children: ReactNode; inquiry?: boolean }) {
  return (
    <div className={s.page}>
      <section className={s.hero} aria-labelledby="lab-title">
        <header className={s.header}>
          <Link href="/prototype/analytics-lab" className={s.brand}><ExhibitLogo className={s.brand} markClass={s.mark} wordClass={s.word} /></Link>
          <nav className={s.nav} aria-label="Prototype navigation">
            <Link href="/case-studies/qylat-analytics">Work</Link>
            <Link href="/about">About</Link>
            <span className={s.navRule} aria-hidden="true" />
            <a href={inquiryMailto("Homepage prototype")} className={s.talk}>Let&apos;s talk</a>
          </nav>
          {/* The full menu is hidden on phones; the inquiry link never is. */}
          {inquiry && <a href={inquiryMailto("Homepage prototype")} className={l.talkSmall}>Let&apos;s talk</a>}
        </header>
        <div className={s.intro}>
          <h1 id="lab-title" className={s.headline}>Complex problems.<span>Intelligent solutions.</span></h1>
          <span className={s.rule} aria-hidden="true" />
        </div>
        {children}
      </section>
      <p className={`${s.protoMark} ${inquiry ? l.markLow : ""}`}>Prototype · synthetic data</p>
    </div>
  );
}
