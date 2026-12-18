import {
  getEssaysForParsha,
  getArchiveParshiot,
  getParshaMeta,
  displayAuthor,
  type EssaySort,
} from "@/lib/content-zichronyonatan";
import { notFound } from "next/navigation";
import Link from "next/link";
import TopBar from "../../TopBar";
import LegacyHashRedirect from "./LegacyHashRedirect";
import EntrySelect from "./EntrySelect";

// Uploads revalidate their parsha page immediately; this is a fallback.
export const revalidate = 3600;

export function generateStaticParams() {
  return getArchiveParshiot().map((p) => ({ slug: p.slug }));
}

export default async function ParshaPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; e?: string }>;
}) {
  const { slug } = await params;
  const { sort: sortParam, e: selectedParam } = await searchParams;
  const sort: EssaySort = sortParam === "author" ? "author" : "date";

  const essays = await getEssaysForParsha(slug, sort);
  const meta = await getParshaMeta(slug);
  if (!meta) return notFound();

  const verified = essays.filter((e) => e.verbatim && !e.placeholder);

  // One essay is shown at a time; `?e=<slug>` picks it, else the first.
  const index = Math.max(
    0,
    verified.findIndex((e) => e.slug === selectedParam),
  );
  const current = verified[index];
  const prev = index > 0 ? verified[index - 1] : undefined;
  const next = index < verified.length - 1 ? verified[index + 1] : undefined;

  const base = `/zichronyonatan/parsha/${slug}`;
  const essayHref = (essaySlug: string, s: EssaySort = sort) => {
    const q = new URLSearchParams();
    if (s === "author") q.set("sort", "author");
    q.set("e", essaySlug);
    return `${base}?${q.toString()}`;
  };
  const byline = (author: string, year: string) =>
    [displayAuthor(author) || "Unsigned", year].filter(Boolean).join(" · ");

  return (
    <>
      <TopBar />
      <main className="zy-main" id="zy-content">
        <LegacyHashRedirect slugs={verified.map((e) => e.slug)} sort={sort} />
        <Link href="/zichronyonatan" className="zy-back-link">
          &larr; All parshiot
        </Link>
        <h1 className="zy-parsha-h1">{meta.parsha}</h1>
        <span className="zy-parsha-book-tag">{meta.book}</span>

        {verified.length === 0 && (
          <p className="zy-placeholder-note">
            No Dvar Torah for {meta.parsha} has been added to the archive yet.
          </p>
        )}

        {verified.length > 1 && (
          <nav className="zy-entries" aria-label={`Divrei Torah on ${meta.parsha}`}>
            <div className="zy-entries-head">
              <span className="zy-entries-count">
                {verified.length} Divrei Torah
              </span>
              <div className="zy-sort-toggle">
                Sort by:{" "}
                <Link
                  href={current ? essayHref(current.slug, "date") : base}
                  className={sort === "date" ? "zy-sort-active" : ""}
                  scroll={false}
                >
                  Year
                </Link>{" "}
                ·{" "}
                <Link
                  href={current ? essayHref(current.slug, "author") : `${base}?sort=author`}
                  className={sort === "author" ? "zy-sort-active" : ""}
                  scroll={false}
                >
                  Author
                </Link>
              </div>
            </div>
            <EntrySelect
              current={index}
              entries={verified.map((e) => ({
                href: essayHref(e.slug),
                label: `${e.title} — ${byline(e.author, e.year)}`,
              }))}
            />
            <ol className="zy-entries-list">
              {verified.map((e, i) => {
                const active = i === index;
                return (
                  <li key={e.slug}>
                    <Link
                      href={essayHref(e.slug)}
                      scroll={false}
                      className={"zy-entry" + (active ? " zy-entry-active" : "")}
                      aria-current={active ? "page" : undefined}
                    >
                      <span className="zy-entry-title">{e.title}</span>
                      <span className="zy-entry-meta">{byline(e.author, e.year)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {current && (
          <article key={current.slug} id="zy-reading" className="zy-essay zy-essay-single">
            <h2 className="zy-essay-title">
              {current.title}
              {current.year ? <span className="zy-essay-year">{current.year}</span> : null}
            </h2>
            <div className="zy-essay-meta">
              {current.date}
              {displayAuthor(current.author) ? ` · ${displayAuthor(current.author)}` : ""}
              {" · "}
              <a
                href={`/zichronyonatan/print/${encodeURIComponent(current.id)}`}
                target="_blank"
                rel="noopener"
                className="zy-print-link"
              >
                Print
              </a>
            </div>
            {current.html ? (
              // Uploaded or edited on the site; sanitized against a strict
              // allowlist when it was saved.
              <div
                className="zy-essay-body"
                dangerouslySetInnerHTML={{ __html: current.html || "" }}
              />
            ) : (
              <div className="zy-essay-body">
                {current.body.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}
          </article>
        )}

        {(prev || next) && (
          <nav className="zy-pager" aria-label="More Divrei Torah on this parsha">
            {prev ? (
              <Link href={`${essayHref(prev.slug)}#zy-reading`} className="zy-pager-link zy-pager-prev">
                <span className="zy-pager-dir">&larr; Previous</span>
                <span className="zy-pager-title">{prev.title}</span>
                <span className="zy-pager-meta">{byline(prev.author, prev.year)}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`${essayHref(next.slug)}#zy-reading`} className="zy-pager-link zy-pager-next">
                <span className="zy-pager-dir">Next &rarr;</span>
                <span className="zy-pager-title">{next.title}</span>
                <span className="zy-pager-meta">{byline(next.author, next.year)}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
    </>
  );
}
