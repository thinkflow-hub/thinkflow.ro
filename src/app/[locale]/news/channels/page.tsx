import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ChannelManager } from "@/components/news/ChannelManager";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return { title: "News Channels", description: "Custom news channels" };
}

export default async function ChannelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-montserrat-bold uppercase mb-2 text-foreground">News Channels</h1>
      <p className="text-sm text-muted mb-6">
        Create custom channels to follow specific topics. Saved in your browser.
      </p>
      <ChannelManager />
    </div>
  );
}
