import { getAllEssays, getBooks, getParshaMeta, getEssaysForParsha, displayAuthor } from "@/lib/content-zichronyonatan";
import { getCurrentParshaSlug } from "@/lib/current-parsha";
import Link from "next/link";
import FlameMark from "./FlameMark";
import { ZyNav } from "./TopBar";
import ArchiveSearch, { type SearchItem } from "./ArchiveSearch";
import SubscribeForm from "./SubscribeForm";

// The featured parsha depends on the current date, so re-render hourly
// instead of freezing the page at build time; uploads revalidate it
// immediately.
export const revalidate = 3600;

export default async function ZichryonYonatanHome() {
  const books = await getBooks();

  // Small index for the search box: titles, parshiot, authors and years.
  const searchItems: SearchItem[] = (await getAllEssays())
    .filter((e) => e.verbatim && !e.placeholder)
    .sort((a, b) => a.bookOrder - b.bookOrder || a.order - b.order || b.year.localeCompare(a.year))
    .map((e) => ({
      slug: e.slug,
      title: e.title,
      parsha: e.parsha,
      parshaSlug: e.parshaSlug,
      author: displayAuthor(e.author),
      year: e.year,
    }));

  // Each parsha card can jump straight to one of its essays (newest first).
  const essaysByParsha = new Map<string, SearchItem[]>();
  for (const item of searchItems) {
    if (!essaysByParsha.has(item.parshaSlug)) essaysByParsha.set(item.parshaSlug, []);
    essaysByParsha.get(item.parshaSlug)!.push(item);
  }

  const currentSlug = getCurrentParshaSlug();
  const currentMeta = currentSlug ? await getParshaMeta(currentSlug) : undefined;
  const currentEssays = currentSlug
    ? (await getEssaysForParsha(currentSlug)).filter((e) => e.verbatim && !e.placeholder)
    : [];

  return (
    <>
      <div className="zy-hero-nav">
        <ZyNav />
      </div>
      <header className="zy-site-header">
        <FlameMark />
        <h1 className="zy-site-title">
          Zichron Yonatan
          <span className="zy-site-title-he">זכרון יונתן</span>
        </h1>
        <div className="zy-header-photo">
          <img src="/yonatan-photo.jpg" alt="" />
        </div>
      </header>

      <main className="zy-main" id="zy-content">
        {currentMeta && currentEssays.length > 0 && (
          <section className="zy-featured">
            <span className="zy-featured-eyebrow">This week&apos;s parsha</span>
            <h2 className="zy-featured-title">{currentMeta.parsha}</h2>
            <ul className="zy-featured-list">
              {currentEssays.map((e) => (
                <li key={e.slug}>
                  <Link href={`/zichronyonatan/parsha/${currentSlug}?e=${encodeURIComponent(e.slug)}`}>
                    {e.title}
                  </Link>
                  {e.year ? <span> &middot; {e.year}</span> : null}
                  {displayAuthor(e.author) ? <span> &middot; {displayAuthor(e.author)}</span> : null}
                  <span> &middot; </span>
                  <a
                    href={`/zichronyonatan/print/${encodeURIComponent(e.id)}`}
                    target="_blank"
                    rel="noopener"
                    className="zy-print-link"
                  >
                    Print
                  </a>
                </li>
              ))}
            </ul>
            <Link href={`/zichronyonatan/parsha/${currentSlug}`} className="zy-featured-cta">
              Read this week&apos;s Divrei Torah &rarr;
            </Link>
          </section>
        )}

        <ArchiveSearch items={searchItems}>
        {books.map((b) => (
          <details className="zy-book-section" key={b.book}>
            <summary className="zy-book-heading">
              {b.book}
            </summary>
            <div className="zy-parsha-grid">
              {b.parshiot.map((p) => {
                const yearRange =
                  p.years.length > 1
                    ? `${p.years[0]}–${p.years[p.years.length - 1]}`
                    : p.years[0];
                const parshaEssays = essaysByParsha.get(p.slug) ?? [];
                const summary = p.hasVerified ? (
                  <span>
                    {p.count} essay{p.count === 1 ? "" : "s"}
                    {yearRange ? ` · ${yearRange}` : ""}
                    {p.authors.length ? ` · ${p.authors.join(", ")}` : ""}
                  </span>
                ) : (
                  <span className="zy-placeholder-tag">None yet</span>
                );
                if (parshaEssays.length === 0) {
                  return (
                    <div
                      key={p.slug}
                      className={"zy-parsha-card" + (!p.hasVerified ? " zy-is-placeholder" : "")}
                    >
                      <Link href={`/zichronyonatan/parsha/${p.slug}`} className="zy-parsha-card-link">
                        <h3>{p.parsha}</h3>
                        {summary}
                      </Link>
                    </div>
                  );
                }
                // Collapsed to the name and a count; tap to list the titles.
                return (
                  <details key={p.slug} className="zy-parsha-card zy-parsha-expand">
                    <summary className="zy-parsha-summary">
                      <h3>{p.parsha}</h3>
                      {summary}
                    </summary>
                    <ul className="zy-card-essays" aria-label={`Divrei Torah on ${p.parsha}`}>
                      {parshaEssays.map((e) => (
                        <li key={e.slug}>
                          <Link href={`/zichronyonatan/parsha/${p.slug}?e=${encodeURIComponent(e.slug)}`}>{e.title}</Link>
                          <span>{[e.year, e.author].filter(Boolean).join(" · ")}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/zichronyonatan/parsha/${p.slug}`} className="zy-parsha-open">
                      Open {p.parsha} &rarr;
                    </Link>
                  </details>
                );
              })}
            </div>
          </details>
        ))}
        </ArchiveSearch>

        <SubscribeForm />
      </main>
    </>
  );
}
