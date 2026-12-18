"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Parsha pages used to stack every essay and link to them as
 * `/parsha/<slug>#<essay>`. Those links live on in emails and bookmarks, so
 * turn the old anchor into the `?e=<essay>` that now picks the essay shown.
 */
export default function LegacyHashRedirect({ slugs, sort }: { slugs: string[]; sort: string }) {
  const router = useRouter();
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash || !slugs.includes(hash)) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("e") === hash) return;
    if (sort === "author") q.set("sort", "author");
    q.set("e", hash);
    router.replace(`${window.location.pathname}?${q.toString()}`, { scroll: false });
  }, [slugs, sort, router]);
  return null;
}
