import { notFound } from "next/navigation";
import { displayAuthor, getAllEssays } from "@/lib/content-zichronyonatan";
import PrintToolbar from "./PrintToolbar";
import "./print.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Print | Zichron Yonatan", robots: { index: false } };

// A printer-friendly page for one Dvar Torah, set like the Zichron Yonatan book
// (EB Garamond, justified text, small-caps parsha and byline).
export default async function PrintEssayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const essay = (await getAllEssays()).find((e) => e.id === decodeURIComponent(id));
  if (!essay || essay.placeholder) notFound();

  const author = displayAuthor(essay.author);
  const byline = [author, essay.date].filter(Boolean).join(" · ");
  const paragraphs = essay.html ? null : essay.body.split("\n\n");

  return (
    <div className="zyp-root">
      <PrintToolbar backHref={`/zichronyonatan/parsha/${essay.parshaSlug}`} />
      <article className="zyp-page">
        <header className="zyp-head">
          <div className="zyp-mark">Zichron Yonatan</div>
          <div className="zyp-parsha">{essay.parsha}</div>
          <h1 className="zyp-title">{essay.title}</h1>
          {byline && <p className="zyp-byline">{byline}</p>}
          <div className="zyp-rule" aria-hidden="true">❦</div>
        </header>
        {essay.html ? (
          // Sanitized against a strict allowlist when it was saved.
          <div className="zyp-body" dangerouslySetInnerHTML={{ __html: essay.html }} />
        ) : (
          <div className="zyp-body">
            {paragraphs!.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
        <footer className="zyp-foot">
          <p>
            The learning on this page should be a merit for the neshama of
            <br />
            Yonatan ben Avraham Avinu a&quot;h.
          </p>
        </footer>
      </article>
    </div>
  );
}
