import { Geist_Mono, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { AttributionProvider } from "@/lib/attribution";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const blackSignature = localFont({
  src: "../../public/fonts/BlackSignature.otf",
  variable: "--font-black-signature",
  display: "swap",
});

// The <html> shell lives here (not in app/layout.tsx) so the locale comes from the URL,
// not from request headers. Reading headers made every page render on each request.
export default function RootDocument({
  locale,
  children,
}: Readonly<{
  locale: string;
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={locale}
      className={`${montserrat.variable} ${geistMono.variable} ${blackSignature.variable} h-full antialiased`}
    >
      <head>
        <link rel="alternate" type="application/atom+xml" title="ThinkFLOW Blog Feed" href="https://thinkflow.ro/feed.xml" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "LocalBusiness"],
              name: "ThinkFLOW",
              url: "https://thinkflow.ro",
              logo: "https://thinkflow.ro/logo.svg",
              description: "Fixed-fee cloud cost audits, website creation and care, short-form clipping and Python automation.",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Bucharest",
                addressCountry: "RO",
              },
              areaServed: "RO",
              contactPoint: {
                "@type": "ContactPoint",
                email: "contact@thinkflow.ro",
                contactType: "sales",
              },
              sameAs: ["https://github.com/thinkflow-hub"],
            }),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <AttributionProvider>{children}</AttributionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
