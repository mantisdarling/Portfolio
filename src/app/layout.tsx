import type { Metadata } from "next";
import { Inter, Geist_Mono, Silkscreen } from "next/font/google";
import { MotionProvider } from "@/components/chrome/MotionProvider";
import { SoundProvider } from "@/components/chrome/SoundProvider";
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
  title: "Harṣẖit (Mantis Dave) K | Empirical Researcher",
  description:
    "Data Science major at IIT Madras, Affiliated Researcher at UT Austin (HETDEX/TACC), exploring AI systems, cybersecurity, privacy, and policy.",
  openGraph: {
    title: "Harṣẖit (Mantis Dave) K | Empirical Researcher",
    description:
      "Bitten by curiosity, tangled in code, chasing what's possible.",
    type: "website",
    url: "https://mantisdarling.in",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} ${silkscreen.variable}`}>
      <body className="antialiased">
        <MotionProvider>
          <SoundProvider>{children}</SoundProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
