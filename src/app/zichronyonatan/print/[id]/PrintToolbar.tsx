"use client";

import { useEffect } from "react";

export default function PrintToolbar({ backHref }: { backHref: string }) {
  // Open the print dialog once the book fonts are ready so the preview matches the page.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("auto") === "0") return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setTimeout(() => window.print(), 250);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="zyp-toolbar">
      <a href={backHref}>&larr; Back</a>
      <button type="button" onClick={() => window.print()}>
        Print
      </button>
    </div>
  );
}
