import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import CarouselForReview from "@/components/carousel-refined/CarouselForReview";
import LogoEntrance from "@/components/carousel-refined/LogoEntrance";
import r from "@/components/carousel-refined/header.module.css";
import s from "@/components/exhibit/exhibit.module.css";

// The optimized carousel with refined demonstrations and the logo entrance. Isolated and never indexed.
export const metadata: Metadata = { title: "Refined homepage hero for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function RefinedCarouselPage() {
  return (
    <LabShell inquiry logo={<LogoEntrance className={s.brand} markClass={s.mark} wordClass={s.word} />} talkClass={{ wide: r.talk, phone: `${r.talk} ${r.talkPhone}` }}>
      <CarouselForReview />
    </LabShell>
  );
}
