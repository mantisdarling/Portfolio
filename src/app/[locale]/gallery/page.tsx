import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { notFound } from "next/navigation";
import { GalleryPageView } from "@/components/pages/GalleryPageView";
import { isSupportedLocale, SUPPORTED_LOCALES } from "@/data/locales";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocalizedGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const normalized = locale.toLowerCase();
  if (!isSupportedLocale(normalized)) notFound();
  return (
    <>
      <PageSchema path="/gallery" locale={normalized} />
      <GalleryPageView locale={normalized} />
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMetadata("/gallery", locale);
}
