"use client";

import { useEffect, useState } from "react";

const EVENT = "zy-auth-change";

/** Tell every mounted nav/footer that the visitor just signed in or out. */
export function announceZyAuth(authed: boolean) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: authed }));
}

/**
 * Whether this visitor is signed in to the Zichron Yonatan admin. `null`
 * until the check returns, so nothing admin-related flashes on screen.
 * (Checked in the browser so the public pages can stay cached.)
 */
export function useZyAuthed(): boolean | null {
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/zichronyonatan/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => live && setAuthed(!!d.authed))
      .catch(() => live && setAuthed(false));
    const onChange = (e: Event) => setAuthed(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener(EVENT, onChange);
    return () => {
      live = false;
      window.removeEventListener(EVENT, onChange);
    };
  }, []);
  return authed;
}
