"use client";

import Link from "next/link";
import { useZyAuthed } from "./useZyAuthed";

// Upload / manage / mailing list: only for signed-in admins.
export default function AdminNavLinks() {
  if (!useZyAuthed()) return null;
  return (
    <>
      <Link href="/zichronyonatan/upload">Upload a Dvar Torah</Link>
      <Link href="/zichronyonatan/manage">Manage</Link>
      <Link href="/zichronyonatan/admin">Mailing list</Link>
    </>
  );
}
