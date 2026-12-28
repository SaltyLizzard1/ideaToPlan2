"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import HeroCarousel from "@/components/carousel-refined/HeroCarousel";
import type { AppId } from "@/components/coverflow/apps";
import OpenScreen from "./OpenScreen";
import { OFFERINGS } from "./offerings";

/**
 * The hero with displays that hold still, carry their titles, and open when clicked:
 * to their own place on a page if `pages` has one, otherwise full screen.
 */
export default function SteadyHero({ pages }: { pages?: Partial<Record<AppId, string>> }) {
  const router = useRouter();
  useEffect(() => { Object.values(pages ?? {}).forEach((href) => router.prefetch(href)); }, [pages, router]);
  const [opened, setOpened] = useState<AppId | null>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);
  const onOpen = useCallback((id: AppId, el: HTMLElement) => {
    if (pages?.[id]) { router.push(pages[id]); return; }
    setFrom(el.getBoundingClientRect());
    setOpened(id);
  }, [pages, router]);
  const onShow = useCallback((id: AppId) => {
    if (pages?.[id]) router.push(pages[id]);
    else setOpened(id);
  }, [pages, router]);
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
      {opened && <OpenScreen id={opened} from={from} onShow={onShow} onClose={close} />}
    </>
  );
}
