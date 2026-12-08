import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findNewsItem, readNewsFile, getAllDates, semanticCluster } from "@/lib/news";
import type { Category } from "@/lib/news-types";
import { CATEGORY_COLORS } from "@/lib/news-types";
import { hasTopicPage, topicSlug } from "@/lib/topics";
import { setRequestLocale } from "next-intl/server";

// `published` arrives as an RFC 2822 string (e.g. "Mon, 27 Jul 2026 03:30:00 GMT"), not ISO.
function formatPublished(published?: string): string {
  if (!published) return "";
  const d = new Date(published);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Too many URLs to prebuild: each one is rendered on first visit, then cached until the next deploy.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; source_id: string }> }): Promise<Metadata> {
  const { source_id } = await params;
  const item = findNewsItem(source_id);
  if (!item) return { title: "Article not found" };
  return { title: item.title, description: item.description || item.summary || "" };
}

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; source_id: string }> }) {
  const { locale, source_id } = await params;
  setRequestLocale(locale);
  const item = findNewsItem(source_id);
  if (!item) notFound();

  const catColor = CATEGORY_COLORS[item.category as Category] || "#94a3b8";

  // Find cluster siblings for timeline
  const dates = getAllDates();
  const recentItems = dates.slice(0, 3).flatMap((d) => readNewsFile(d));
  const clustered = semanticCluster(recentItems);
  let timelineItems: typeof recentItems = [];
  for (const [, group] of clustered) {
    if (group.some((i) => i.source_id === source_id) && group.length > 1) {
      timelineItems = group.filter((i) => i.source_id !== source_id);
      break;
    }
  }

  // schema_org is built from third-party RSS titles/descriptions (untrusted),
  // unlike the blog's own authored frontmatter -- escape `<` so a feed title
  // containing "</script>" can't break out of the tag.
  const schemaOrgJson = item.schema_org ? JSON.stringify(item.schema_org).replace(/</g, "\\u003c") : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {schemaOrgJson && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaOrgJson }} />
      )}

      <Link href={`/${locale}/news`} className="mb-6 inline-block text-sm text-muted hover:text-foreground transition-colors">
        ← Back to News
      </Link>

      <article>
        <div className="mb-4 flex items-center gap-2">
          <span
            className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white"
            style={{ backgroundColor: catColor }}
          >
            {item.category}
          </span>
          <span className="text-xs text-muted">{item.source_name}</span>
          <span className="text-xs text-muted">{formatPublished(item.published)}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 text-foreground">{item.title}</h1>

        {item.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.thumbnail} alt="" className="mb-6 w-full rounded-xl object-cover max-h-96" loading="lazy" decoding="async" />
        )}

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-6 inline-flex items-center gap-1.5 glass-button px-4 py-2 text-sm font-medium text-white transition-colors"
        >
          Read original ↗
        </a>

        {item.sentiment && (
          <p className="mb-4 text-sm">
            Sentiment:{" "}
            <span className={
              item.sentiment === "positive" ? "text-green-500" :
              item.sentiment === "negative" ? "text-red-500" : "text-muted"
            }>
              {item.sentiment}
            </span>
          </p>
        )}

        {/* AI Summaries */}
        <div className="mb-8 space-y-4">
          {item.summary && (
            <section>
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-2">TL;DR</h2>
              <p className="text-sm leading-relaxed">{item.summary}</p>
            </section>
          )}
          {item.summary_detailed && (
            <section>
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-2">Detailed Summary</h2>
              <p className="text-sm leading-relaxed">{item.summary_detailed}</p>
            </section>
          )}
          {item.summary_bullets && (
            <section>
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-2">Key Points</h2>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1">
                {item.summary_bullets.split("\n").filter(Boolean).map((point, i) => (
                  <li key={i}>{point.replace(/^[-*]\s*/, "")}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Keywords */}
        {item.keywords && item.keywords.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-2">Keywords</h2>
            <div className="flex flex-wrap gap-1.5">
              {item.keywords.map((kw) =>
                hasTopicPage(kw) ? (
                  <Link
                    key={kw}
                    href={`/${locale}/news/topic/${topicSlug(kw)}`}
                    className="rounded-full border border-border bg-white/5 px-2.5 py-1 text-xs text-muted hover:text-foreground hover:border-accent/30 transition-colors"
                  >
                    {kw}
                  </Link>
                ) : (
                  <span key={kw} className="rounded-full border border-border bg-white/5 px-2.5 py-1 text-xs text-muted">
                    {kw}
                  </span>
                ),
              )}
            </div>
          </div>
        )}

        {/* Source metadata */}
        <div className="mb-8 glass-card relative noise-overlay p-4 text-xs text-muted space-y-1">
          {item.source_name && <p>Source: {item.source_name}</p>}
          {item.subreddit && <p>Subreddit: r/{item.subreddit}</p>}
          {item.comments_url && (
            <p>
              <a href={item.comments_url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                View comments ↗
              </a>
            </p>
          )}
          {item.score > 0 && <p>Score: {item.score}</p>}
          {item.language && <p>Language: {item.language}</p>}
        </div>
      </article>

      {/* Timeline: related articles from same cluster */}
      {timelineItems.length > 0 && (
        <section className="border-t border-border pt-6 mt-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Also covered by</h2>
          <div className="space-y-2">
            {timelineItems.map((related) => (
              <a
                key={related.source_id}
                href={related.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 glass-card relative noise-overlay p-3 text-sm transition-colors"
              >
                {related.favicon && (
                  <img src={related.favicon} alt="" className="h-4 w-4 rounded-sm" loading="lazy" decoding="async" />
                )}
                <span className="shrink-0 rounded border border-border bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-muted">
                  {related.source_name}
                </span>
                <span className="truncate">{related.title}</span>
                <span className="shrink-0 text-xs text-muted">{related.score}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
