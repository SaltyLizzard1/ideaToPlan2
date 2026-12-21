import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/outfit/wght.css";
import Exhibit from "@/components/exhibit/Exhibit";
import ExhibitLogo from "@/components/exhibit/ExhibitLogo";
import s from "@/components/exhibit/exhibit.module.css";
import { inquiryMailto } from "@/lib/inquiry";

// Homepage hero prototype built from the approved concept image.
// Isolated and never indexed. The production homepage, planning app, Stripe,
// analytics, data layers, case study and original logo assets are untouched.
// Remove this route and components/exhibit/ to remove the prototype.

export const metadata: Metadata = {
  title: "Homepage prototype: exhibit | IdeaToPlan",
  robots: { index: false, follow: false, nocache: true },
};

export default function ExhibitPrototype() {
  return (
    <div className={s.page}>
      <section className={s.hero} aria-labelledby="ex-title">
        <header className={s.header}>
          <Link href="/prototype/exhibit" className={s.brand}>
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

        <Exhibit />
      </section>

      <p className={s.protoMark}>Prototype · placeholder application screens</p>
    </div>
  );
}
