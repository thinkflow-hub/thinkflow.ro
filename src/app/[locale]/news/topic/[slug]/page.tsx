import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsFeed } from "@/components/news/NewsFeed";
import { getAllDates } from "@/lib/news";
import { isListedSlug, topicItems, topicName } from "@/lib/topics";
import { setRequestLocale } from "next-intl/server";

// Rendered on first visit, then cached until the next deploy. Only listed topics get here.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const slug = decodeURIComponent((await params).slug);
  return { title: `News — Topic: ${slug}`, description: `News filtered by topic: ${slug}` };
}

export default async function NewsTopicPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug: segment, locale } = await params;
  const slug = decodeURIComponent(segment); // non-ASCII topics arrive percent-encoded
  setRequestLocale(locale);
  if (!isListedSlug(slug)) notFound(); // second line of defence behind the middleware
  const topic = topicName(slug);

  const dates = getAllDates();
  const items = topicItems(slug);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <section className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-montserrat-bold uppercase tracking-tight text-foreground">
          Topic: {topic}
        </h1>
        <p className="text-muted mt-2 text-sm">{items.length} stories found</p>
      </section>

      <NewsFeed items={items} dates={dates} />
    </div>
  );
}
