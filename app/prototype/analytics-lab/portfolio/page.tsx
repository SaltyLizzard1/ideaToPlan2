import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import SteadyHero from "@/components/carousel-steady/SteadyHero";
import LogoEntrance from "@/components/carousel-refined/LogoEntrance";
import r from "@/components/carousel-refined/header.module.css";
import s from "@/components/exhibit/exhibit.module.css";

// The carousel, with each finished project opening at its own place on the work page.
const PAGES = { analytics: "/prototype/analytics-lab/portfolio/work#marketing-dashboard" };

export const metadata: Metadata = { title: "Portfolio for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function PortfolioPage() {
  return (
    <LabShell inquiry work="/prototype/analytics-lab/portfolio/work" offer="I build custom dashboards, automations and websites for enterprise and small business." logo={<LogoEntrance className={s.brand} markClass={s.mark} wordClass={s.word} />} talkClass={{ wide: r.talk, phone: `${r.talk} ${r.talkPhone}` }}>
      <SteadyHero pages={PAGES} />
    </LabShell>
  );
}
