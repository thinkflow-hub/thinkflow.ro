import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thinkflow.ro"),
  title: {
    template: "%s | ThinkFLOW",
    default: "ThinkFLOW — Cloud Cost Audits, Website Care & Automation",
  },
  description:
    "Fixed-fee cloud cost audits, website creation and care, short-form clipping and Python automation. Real case study: 86% cloud bill cut, methodology public.",
  openGraph: {
    title: "ThinkFLOW — Cloud Cost Audits, Website Care & Automation",
    description: "Fixed-fee cloud cost audits, website creation and care, short-form clipping and Python automation.",
    url: "https://thinkflow.ro",
    siteName: "ThinkFLOW",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
