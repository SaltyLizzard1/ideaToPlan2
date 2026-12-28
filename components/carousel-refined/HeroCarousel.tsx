"use client";

import { useCallback, useRef, useState } from "react";
import { IDEA_LINGER_MS, IdeaBreakout, IdeaScreen } from "@/components/idea/Idea";
import { JOURNEY_LINGER_MS, JourneyBreakout, JourneyScreen } from "@/components/journey/Journey";
import { LiveBreakout, LiveScreen } from "@/components/analytics-motion/AnalyticsLive";
import { ProfileBreakout, ProfileScreen } from "@/components/assessment/Profile";
import { AUTOMATION_LINGER_MS, AutomationBreakout, AutomationScreen } from "@/components/automation/Automation";
import { PLATFORM_LINGER_MS, PlatformBreakout, PlatformScreen } from "@/components/platform/Platform";
import { RunwayBreakout, RunwayScreen } from "@/components/runway/Runway";
import { QUIZ_LINGER_MS, QuizBreakout, QuizScreen } from "@/components/quizwalk/QuizWalk";
import { CHOICES_LINGER_MS, ChoicesBreakout, ChoicesScreen } from "@/components/choices/Choices";
import { ASK_LINGER_MS, QuestionsBreakout, QuestionsScreen } from "@/components/questions/Questions";
import { UnfoldBreakout, UnfoldScreen } from "@/components/unfold/Unfold";
import type { Kit, Steady } from "@/components/carousel-optimized/OptimizedCarousel";
import RefinedCarousel from "./RefinedCarousel";

/** Proposed December 2026: one real tool, no customer activity, and wording about what was built. */
const CONCEPT = { title: "Digital Product Development", value: "From first idea to working product.", evidence: "Self-initiated project: Quit Your Life and Travel" };
/** The other proposal: one person's path through the site. */
const JOURNEY = { ...CONCEPT, value: "Tools that help people decide and act." };

/** The third proposal: the skills assessment as the main event, in Liz's words. */
const BUSINESS = { title: "Digital Product Development", value: "I build tools that turn people’s answers into practical next steps.", evidence: "Featured project: Quit Your Life and Travel" };

/** The hero with every signature motion built so far. */
export default function HeroCarousel({ concept, steady, copy }: { steady?: Steady; copy?: Kit["copy"]; concept?: "calculator" | "journey" | "idea" | "still" | "profile" | "quiz" | "questions" | "choices" }) {
  const [walked, setWalked] = useState(false);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The path returns to its first page once the display is well behind the front.
  const walk = useCallback((done: boolean) => {
    clearTimeout(later.current);
    setWalked(done);
    if (done) later.current = setTimeout(() => { if (!document.querySelector("[data-breakout=qylat]")) setWalked(false); }, 9000);
  }, []);
  const [worked, setWorked] = useState(true);
  const [k, setK] = useState(0);
  const [done, setDone] = useState(true);
  return (
    <RefinedCarousel
      steady={steady}
      copy={copy}
      analytics={{ screen: <LiveScreen k={k} variant="live" />, breakout: (_run, playing) => <LiveBreakout k={k} variant="live" playing={playing} onSettle={setK} /> }}
      n8n={{ screen: <AutomationScreen done={done} />, breakout: (_run, playing) => <AutomationBreakout playing={playing} onDone={setDone} />, linger: AUTOMATION_LINGER_MS }}
      qylat={concept === "choices"
        ? { screen: <ChoicesScreen done={walked} />, breakout: (_run, playing) => <ChoicesBreakout playing={playing} onDone={walk} />, copy: BUSINESS, linger: CHOICES_LINGER_MS }
        : concept === "questions"
        ? { screen: <QuestionsScreen done={walked} />, breakout: (_run, playing) => <QuestionsBreakout playing={playing} onDone={walk} />, copy: BUSINESS, linger: ASK_LINGER_MS }
        : concept === "quiz"
        ? { screen: <QuizScreen done={walked} />, breakout: (_run, playing) => <QuizBreakout playing={playing} onDone={walk} />, copy: BUSINESS, linger: QUIZ_LINGER_MS }
        : concept === "profile"
        ? { screen: <ProfileScreen />, breakout: () => <ProfileBreakout />, copy: BUSINESS }
        : concept === "still"
        ? { screen: <UnfoldScreen />, breakout: () => <UnfoldBreakout />, copy: BUSINESS }
        : concept === "idea"
        ? { screen: <IdeaScreen done={walked} />, breakout: (_run, playing) => <IdeaBreakout playing={playing} onDone={walk} />, copy: BUSINESS, linger: IDEA_LINGER_MS }
        : concept === "journey"
        ? { screen: <JourneyScreen done={walked} />, breakout: (_run, playing) => <JourneyBreakout playing={playing} onDone={walk} />, copy: JOURNEY, linger: JOURNEY_LINGER_MS }
        : concept
        ? { screen: <RunwayScreen done={worked} />, breakout: (_run, playing) => <RunwayBreakout playing={playing} onDone={setWorked} />, copy: CONCEPT }
        : { screen: <PlatformScreen />, breakout: (_run, playing) => <PlatformBreakout playing={playing} />, linger: PLATFORM_LINGER_MS }}
    />
  );
}
