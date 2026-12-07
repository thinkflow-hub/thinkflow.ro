import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAllPosts, getCategories } from "@/lib/posts";
import BlogContent from "@/components/BlogContent";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t("blog.title"),
    description: t("blog.description"),
    alternates: localeAlternates(locale, "/blog"),
  };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const posts = getAllPosts(locale);
  const categories = getCategories(locale);

  return <BlogContent posts={posts} categories={categories} />;
}
