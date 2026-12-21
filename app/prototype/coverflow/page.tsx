import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/sora/wght.css";
import AnimatedLogo from "@/components/AnimatedLogo";
import Coverflow from "@/components/coverflow/Coverflow";
import s from "@/components/coverflow/coverflow.module.css";
import { inquiryMailto } from "@/lib/inquiry";

// Homepage hero prototype: full-width 3D coverflow of real applications.
// Isolated, never indexed. The production homepage (app/page.tsx), planning
// app, Stripe, analytics and data layers are untouched. Remove this route and
// components/coverflow/ to remove the prototype.

export const metadata: Metadata = {
  title: "Homepage prototype: coverflow | IdeaToPlan",
  robots: { index: false, follow: false, nocache: true },
};

export default function CoverflowPrototype() {
  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <div className={`page-container ${s.topbarInner}`}>
          <Link href="/prototype/coverflow" aria-label="IdeaToPlan" className={s.logo}>
            <AnimatedLogo showTagline={false} animate className="w-full h-auto" />
          </Link>
          <nav className={s.nav} aria-label="Prototype navigation">
            <Link href="/case-studies/qylat-analytics">Work</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className={s.hero} aria-labelledby="cf-title">
          <div className={s.glow} aria-hidden="true" />
          <div className={s.floor} aria-hidden="true" />

          <div className={s.intro}>
            <h1 id="cf-title" className={s.headline}>
              Complex problems.
              <span>Intelligent solutions.</span>
            </h1>
            <p className={s.tags}>
              Automation <i aria-hidden="true">·</i> Integration <i aria-hidden="true">·</i> Analytics{" "}
              <i aria-hidden="true">·</i> AI
            </p>
            <div className={s.ctas}>
              <Link href="/case-studies/qylat-analytics" className={s.cta}>
                Explore my work <span aria-hidden="true">→</span>
              </Link>
              <a href={inquiryMailto("Homepage prototype")} className={s.ctaGhost}>
                Let&apos;s talk
              </a>
            </div>
          </div>

          <Coverflow />
        </section>
      </main>

      <p className={s.protoMark}>Prototype · placeholder application screens</p>
    </div>
  );
}
