"use client";

import { useEffect } from "react";

/**
 * On phones the entry list is a sideways-swiping strip. Slide the strip (not
 * the page) so the essay being read is in view, e.g. after Next or a shared link.
 */
export default function ActiveEntryInView({ active }: { active: string }) {
  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".zy-entries-list");
    const card = list?.querySelector<HTMLElement>(".zy-entry-active");
    if (!list || !card || list.scrollWidth <= list.clientWidth) return;
    const left = card.offsetLeft - list.offsetLeft;
    const target = left - (list.clientWidth - card.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);
  return null;
}
