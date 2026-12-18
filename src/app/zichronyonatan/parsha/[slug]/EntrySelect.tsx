"use client";

import { useRouter } from "next/navigation";

/** Phone-sized stand-in for the entry list: one native picker. */
export default function EntrySelect({
  entries,
  current,
}: {
  entries: { href: string; label: string }[];
  current: number;
}) {
  const router = useRouter();
  return (
    <label className="zy-entry-select">
      <span className="zy-entry-select-label">
        Showing {current + 1} of {entries.length}
      </span>
      <select
        value={entries[current]?.href}
        onChange={(ev) => router.push(ev.target.value, { scroll: false })}
      >
        {entries.map((e) => (
          <option key={e.href} value={e.href}>
            {e.label}
          </option>
        ))}
      </select>
    </label>
  );
}
