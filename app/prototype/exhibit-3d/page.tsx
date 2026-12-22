import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/outfit/wght.css";
import Exhibit3D from "@/components/exhibit3d/Exhibit3D";
import ExhibitLogo from "@/components/exhibit/ExhibitLogo";
import s from "@/components/exhibit/exhibit.module.css";
import { inquiryMailto } from "@/lib/inquiry";

// Proof of concept: the approved exhibit with a physical 3D display and chart breakout on QYLAT Analytics.
// Isolated and never indexed. The production homepage, planning app, Stripe,
// analytics, data layers, case study and original logo assets are untouched.
// Remove this route and components/exhibit3d/ to remove the proof of concept.

export const metadata: Metadata = {
  title: "Homepage prototype: exhibit with 3D display | IdeaToPlan",
  robots: { index: false, follow: false, nocache: true },
};

export default function ExhibitPrototype() {
  return (
    <div className={s.page}>
      <section className={s.hero} aria-labelledby="ex-title">
        <header className={s.header}>
          <Link href="/prototype/exhibit-3d" className={s.brand}>
            <ExhibitLogo className={s.brand} markClass={s.mark} wordClass={s.word} />
          </Link>
          <nav className={s.nav} aria-label="Prototype navigation">
            <Link href="/case-studies/qylat-analytics">Work</Link>
            <Link href="/about">About</Link>
            <span className={s.navRule} aria-hidden="true" />
            <a href={inquiryMailto("Homepage prototype")} className={s.talk}>
              Let&apos;s talk
            </a>
          </nav>
        </header>

        <div className={s.intro}>
          <h1 id="ex-title" className={s.headline}>
            Complex problems.
            <span>Intelligent solutions.</span>
          </h1>
          <span className={s.rule} aria-hidden="true" />
        </div>

        <Exhibit3D />
      </section>

      <p className={s.protoMark}>Prototype · placeholder screens · synthetic data</p>
    </div>
  );
}
