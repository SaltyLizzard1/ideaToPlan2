import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import SteadyHero from "@/components/carousel-steady/SteadyHero";
import LogoEntrance from "@/components/carousel-refined/LogoEntrance";
import r from "@/components/carousel-refined/header.module.css";
import s from "@/components/exhibit/exhibit.module.css";

// The hero with still displays, a title on every screen and a full-screen view. The refined hero is unchanged. Isolated and never indexed.
export const metadata: Metadata = { title: "Steady carousel for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function SteadyCarouselPage() {
  return (
    <LabShell inquiry offer="I build custom dashboards, automations and websites for enterprise and small business." logo={<LogoEntrance className={s.brand} markClass={s.mark} wordClass={s.word} />} talkClass={{ wide: r.talk, phone: `${r.talk} ${r.talkPhone}` }}>
      <SteadyHero />
    </LabShell>
  );
}
