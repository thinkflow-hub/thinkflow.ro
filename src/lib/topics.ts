import { getAllDates, readNewsFile } from "@/lib/news";
import type { NewsItem } from "@/lib/news-types";
import slugs from "@/generated/topic-slugs.json";

// Which topics exist is decided in scripts/gen-topic-slugs.mjs. Anything outside that list is
// answered with a 404 by the middleware, so made-up URLs are never rendered or cached.

const RECENT_DAYS = 14;
const known = new Set<string>(slugs);

export function topicSlug(keyword: string): string {
  return keyword.toLowerCase().replace(/\s+/g, "-");
}

export function topicName(slug: string): string {
  return slug.replace(/-/g, " ").toLowerCase();
}

export function hasTopicPage(keyword: string): boolean {
  return known.has(topicSlug(keyword));
}

export function isListedSlug(slug: string): boolean {
  return known.has(slug);
}

export function topicItems(slug: string): NewsItem[] {
  const topic = topicName(slug);
  return getAllDates()
    .slice(0, RECENT_DAYS)
    .flatMap((d) => readNewsFile(d))
    .filter((item) =>
      [item.title, item.description, ...(item.keywords || [])].join(" ").toLowerCase().includes(topic),
    );
}
