import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/outfit/wght.css";
import MarketingDashboard from "@/components/portfolio/MarketingDashboard";
import w from "@/components/portfolio/work.module.css";
import ExhibitLogo from "@/components/exhibit/ExhibitLogo";
import s from "@/components/exhibit/exhibit.module.css";
import { inquiryMailto } from "@/lib/inquiry";

// One page for the detail behind every carousel screen. Each project is a section
// with its own address. The first one is here for review. Isolated and never indexed.
export const metadata: Metadata = { title: "Work | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

const HOME = "/prototype/analytics-lab/portfolio";

export default function WorkPage() {
  return (
    <div className={`${s.page} ${w.page}`}>
      <header className={w.top}>
        <Link href={HOME} className={s.brand}><ExhibitLogo className={s.brand} markClass={s.mark} wordClass={s.word} /></Link>
        <Link href={HOME} className={w.back}><span aria-hidden="true">←</span> All projects</Link>
        <a href={inquiryMailto("Work")} className={w.talk}>Let&apos;s talk</a>
      </header>
      <main>
        <MarketingDashboard />
      </main>
    </div>
  );
}
