"use client";

import Link from "next/link";
import { useZyAuthed } from "./useZyAuthed";

// The only place the admin sign-in is offered to the public.
export default function FooterLogin() {
  if (useZyAuthed() !== false) return null;
  return (
    <p className="zy-footer-login">
      <Link href="/zichronyonatan/manage">Log in</Link>
    </p>
  );
}
