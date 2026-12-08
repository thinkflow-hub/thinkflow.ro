import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import topicSlugs from "./generated/topic-slugs.json";

const intl = createMiddleware(routing);
const topics = new Set<string>(topicSlugs);
const TOPIC_PATH = /^\/(?:(?:en|ro)\/)?news\/topic\/([^/]+)\/?$/;

// Exact canonical spelling only: case or encoding variants would each become a new cache entry.
function isListedTopic(segment: string): boolean {
  try {
    const slug = decodeURIComponent(segment);
    return topics.has(slug) && new URL(`/${slug}`, "http://x").pathname === `/${segment}`;
  } catch {
    return false;
  }
}

export default function middleware(request: NextRequest) {
  const topic = request.nextUrl.pathname.match(TOPIC_PATH);
  if (topic && !isListedTopic(topic[1])) return new NextResponse("Not Found", { status: 404 });
  return intl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|fonts|images|favicon|icon.svg|logo.svg|logo-inline.svg|llms.txt|robots.txt|sitemap.xml|sitemap-images|feed.xml|rapoarte).*)"],
};
