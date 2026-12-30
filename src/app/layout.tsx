import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, Geist_Mono, Silkscreen } from "next/font/google";
import { MotionProvider } from "@/components/chrome/MotionProvider";
import { SoundProvider } from "@/components/chrome/SoundProvider";
import { WebVitalsReporter } from "@/components/chrome/WebVitalsReporter";
import { origin } from "@/lib/siteOrigin";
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

export const metadata: Metadata = { metadataBase: new URL(origin) };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const rawLocale = hdrs.get("x-locale");
  const htmlLang =
    rawLocale === "hi" || rawLocale === "ru" || rawLocale === "en"
      ? rawLocale
      : "en";
  return (
    <html lang={htmlLang} className={`${inter.variable} ${geistMono.variable} ${silkscreen.variable}`}>
      <body className="antialiased">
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
