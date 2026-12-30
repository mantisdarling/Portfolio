import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { notFound } from "next/navigation";
import { PortfolioHome } from "@/components/sections/PortfolioHome";
import { isSupportedLocale, SUPPORTED_LOCALES } from "@/data/locales";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const normalized = locale.toLowerCase();

  if (!isSupportedLocale(normalized)) {
    notFound();
  }

  return (
    <>
      <PageSchema path="/" locale={normalized} />
      <PortfolioHome locale={normalized} />
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMetadata("/", locale);
}
