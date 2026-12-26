import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import HeroCarousel from "@/components/carousel-refined/HeroCarousel";
import LogoEntrance from "@/components/carousel-refined/LogoEntrance";
import r from "@/components/carousel-refined/header.module.css";
import s from "@/components/exhibit/exhibit.module.css";

// A proposal for how QYLAT appears in the hero. The refined hero itself is unchanged. Isolated and never indexed.
export const metadata: Metadata = { title: "QYLAT assessment still for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function QylatProfilePage() {
  return (
    <LabShell inquiry logo={<LogoEntrance className={s.brand} markClass={s.mark} wordClass={s.word} />} talkClass={{ wide: r.talk, phone: `${r.talk} ${r.talkPhone}` }}>
      <HeroCarousel concept="profile" />
    </LabShell>
  );
}
