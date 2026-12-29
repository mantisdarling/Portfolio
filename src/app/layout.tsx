import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, Geist_Mono, Silkscreen } from "next/font/google";
import { MotionProvider } from "@/components/chrome/MotionProvider";
import { SoundProvider } from "@/components/chrome/SoundProvider";
import { WebVitalsReporter } from "@/components/chrome/WebVitalsReporter";
import { SITE } from "@/data/portfolio";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mantisdarling.in"),
  title: "Mantis Dave | Empirical Researcher",
  description:
    "Data Science major at IIT Madras, Affiliated Researcher at UT Austin (HETDEX/TACC), exploring AI systems, cybersecurity, privacy, and policy.",
  openGraph: {
    title: "Mantis Dave | Empirical Researcher",
    description:
      "Bitten by curiosity, tangled in code, chasing what's possible.",
    type: "website",
    url: "https://mantisdarling.in",
  },
  alternates: {
    canonical: "https://mantisdarling.in",
    languages: {
      en: "https://mantisdarling.in/en",
      hi: "https://mantisdarling.in/hi",
      ru: "https://mantisdarling.in/ru",
      "x-default": "https://mantisdarling.in",
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const nonce = hdrs.get("x-nonce") ?? undefined;
  const rawLocale = hdrs.get("x-locale");
  const htmlLang =
    rawLocale === "hi" || rawLocale === "ru" || rawLocale === "en"
      ? rawLocale
      : "en";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://mantisdarling.in/#person",
        name: SITE.name,
        alternateName: ["Mantis Dave", "MANTISDARLING"],
        url: SITE.website,
        email: `mailto:${SITE.email}`,
        jobTitle: SITE.role,
        description:
          "Data Science major at IIT Madras, Affiliated Researcher at UT Austin (HETDEX and TACC), and Offensive Security Researcher exploring AI systems, cybersecurity, privacy, and policy.",
        sameAs: [
          SITE.orcid,
          SITE.github,
          SITE.linkedin,
          SITE.x,
          SITE.bluesky,
          SITE.googleDev,
          SITE.website,
        ],
        affiliation: [
          {
            "@type": "Organization",
            name: "The University of Texas at Austin (TACC / HETDEX Consortium)",
          },
          {
            "@type": "EducationalOrganization",
            name: "Indian Institute of Technology, Madras",
          },
          {
            "@type": "Organization",
            name: "U.S. Department of Defense Vulnerability Disclosure Program",
          },
          {
            "@type": "Organization",
            name: "NSF and DOE Vera C. Rubin Observatory",
          },
          {
            "@type": "Organization",
            name: "XY Combinator",
          },
        ],
      },
      {
        "@type": "ProfilePage",
        "@id": "https://mantisdarling.in/#profile",
        url: SITE.website,
        name: "Mantis Dave | Empirical Researcher",
        mainEntity: {
          "@id": "https://mantisdarling.in/#person",
        },
      },
    ],
  };

  return (
    <html lang={htmlLang} className={`${inter.variable} ${geistMono.variable} ${silkscreen.variable}`}>
      <body className="antialiased">
        <script type="application/ld+json" nonce={nonce}>
          {JSON.stringify(jsonLd)}
        </script>
        <MotionProvider>
          <SoundProvider>
            <WebVitalsReporter />
            {children}
          </SoundProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
