"use client";

import { useCallback, useMemo, useState } from "react";
import HeroCarousel from "@/components/carousel-refined/HeroCarousel";
import type { AppId } from "@/components/coverflow/apps";
import OpenScreen from "./OpenScreen";
import { OFFERINGS } from "./offerings";

/** The hero with displays that hold still, carry their titles, and open full screen. */
export default function SteadyHero() {
  const [opened, setOpened] = useState<AppId | null>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);
  const onOpen = useCallback((id: AppId, el: HTMLElement) => {
    setFrom(el.getBoundingClientRect());
    setOpened(id);
  }, []);
  const close = useCallback(() => {
    setOpened(null);
    // The display in front may have changed, and with it the button that had the focus.
    setTimeout(() => {
      if (document.activeElement === document.body) document.querySelector<HTMLElement>("[data-app][data-active=true] > button")?.focus({ preventScroll: true });
    }, 60);
  }, []);
  const steady = useMemo(() => ({ opened, onOpen }), [opened, onOpen]);
  return (
    <>
      <HeroCarousel concept="choices" steady={steady} copy={OFFERINGS} />
      {opened && <OpenScreen id={opened} from={from} onShow={setOpened} onClose={close} />}
    </>
  );
}
