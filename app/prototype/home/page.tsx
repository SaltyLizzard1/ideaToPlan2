import type { Metadata } from "next";
import Link from "next/link";
import AnimatedLogo from "@/components/AnimatedLogo";
import Hero from "@/components/prototype/Hero";
import DataStory from "@/components/prototype/DataStory";
import s from "@/components/prototype/proto.module.css";

// Homepage redesign prototype, phase 1: hero and one storytelling section.
// Isolated route: the real homepage (app/page.tsx), the planning app, Stripe,
// analytics and data layers are untouched. Never indexed. Delete this route and
// components/prototype/ to remove the prototype entirely.

export const metadata: Metadata = {
  title: "Homepage prototype | IdeaToPlan",
  robots: { index: false, follow: false, nocache: true },
};

export default function HomepagePrototype() {
  return (
    <div className={s.proto}>
      <header className={s.topbar}>
        <div className={`page-container ${s.topbarInner}`}>
          <Link href="/prototype/home" aria-label="IdeaToPlan" className={s.logo}>
            <AnimatedLogo showTagline={false} animate className="w-full h-auto" />
          </Link>
          <nav className={s.topnav} aria-label="Prototype navigation">
            <Link href="/case-studies/qylat-analytics">Work</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </header>

      <main>
        <Hero />
        <DataStory />
      </main>

      <p className={s.protoMark}>Prototype · illustrative visuals</p>
    </div>
  );
}
